import { useEffect, useState } from 'react'
import { downloadPdf, downloadExcel, downloadWord } from './exports'
import Reports from './Reports'
import Transactions from './Transactions'

const PAGES = ['Dashboard', 'Open Account', 'Accounts', 'Transactions', 'Reports']
const rupees = n => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })
const empty = { accountNumber: '', holderName: '', type: 'SAVINGS', overdraftLimit: '', loanAmount: '', interestRate: '' }

async function request(auth, path, body, method = 'GET') {
  const res = await fetch('/api' + path, {
    method,
    headers: { Authorization: auth, 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  let data = null
  try { data = text ? JSON.parse(text) : null } catch { /* not JSON */ }
  if (res.status === 401) throw new Error('Wrong username or password')
  if (!res.ok) throw new Error(data?.detail || 'Request failed')
  return data
}

function Login({ onLogin }) {
  const [user, setUser] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [show, setShow] = useState(false)

  async function submit(e) {
    e.preventDefault()
    const auth = 'Basic ' + btoa(user + ':' + password)
    try {
      await request(auth, '/accounts')
      onLogin({ user, auth })
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="login">
      <form onSubmit={submit}>
        <h1>XYZ Bank</h1>
        <p>Staff sign in</p>
        <label>Username<input value={user} onChange={e => setUser(e.target.value)} required /></label>
        <label htmlFor="pw">Password</label>
        <div className="pw">
          <input id="pw" type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} required />
          <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide password' : 'Show password'}>
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" />
              {show && <path d="M4 4l16 16" />}
            </svg>
          </button>
        </div>
        {error && <p className="error">{error}</p>}
        <button>Sign in</button>
      </form>
    </div>
  )
}

function Table({ head, rows, emptyText }) {
  if (!rows.length) return <p>{emptyText}</p>
  return (
    <div className="scroll">
      <table>
        <thead><tr>{head.map(h => <th key={h}>{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} data-label={head[j]}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}

function Bank({ session, onLogout }) {
  const [page, setPage] = useState('Dashboard')
  const [accounts, setAccounts] = useState([])
  const [report, setReport] = useState([])
  const [message, setMessage] = useState(null)
  const [form, setForm] = useState(empty)
  const [search, setSearch] = useState('')
  const [history, setHistory] = useState(null)
  const [menu, setMenu] = useState(false)

  const api = (path, body, method) => request(session.auth, path, body, method)
  const load = async () => {
    setAccounts(await api('/accounts'))
    setReport(await api('/report/daily'))
  }
  const run = async (action, success) => {
    try {
      await action()
      await load()
      setMessage(success ? { text: success } : null)
    } catch (e) {
      setMessage({ text: e.message, bad: true })
    }
  }
  useEffect(() => { run(async () => {}) }, [])

  const go = p => { setMenu(false); setPage(p); setMessage(null);  setHistory(null) }
  const sorted = list => [...list].sort((a, b) => b.dateTime.localeCompare(a.dateTime))
  const total = type => report.filter(t => t.type === type).reduce((s, t) => s + Number(t.amount), 0)
  const txRows = list => sorted(list).map(t => [new Date(t.dateTime).toLocaleString('en-IN'), t.type, rupees(t.amount), rupees(t.balanceAfter)])
  const txHead = ['Date', 'Type', 'Amount', 'Balance']
  const field = (name, label, type = 'text') => (
    <label>{label}
      <input type={type} value={form[name]} required onChange={e => setForm({ ...form, [name]: e.target.value })} />
    </label>
  )

  const create = e => {
    e.preventDefault()
    run(async () => {
      const body = Object.fromEntries(Object.entries(form).filter(([, v]) => v !== ''))
      await api('/accounts', body, 'POST')
      setForm(empty)
    }, 'Account opened')
  }

  const shown = accounts.filter(a => (a.accountNumber + a.holderName).toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="shell">
      <header>
        <b>XYZ Bank</b>
        <button onClick={() => setMenu(!menu)} aria-expanded={menu}>{menu ? 'Close' : 'Menu'}</button>
      </header>
      <nav className={menu ? 'open' : ''}>
        <h2>XYZ Bank</h2>
        {PAGES.map(p => <button key={p} className={p === page ? 'on' : ''} onClick={() => go(p)}>{p}</button>)}
        <div className="who">{session.user}<button onClick={onLogout}>Sign out</button></div>
      </nav>

      <main>
        <h1>{page}</h1>
        {message && <p className={message.bad ? 'msg bad' : 'msg'}>{message.text}</p>}

        {page === 'Dashboard' && (
          <dl className="stats">
            {[['Total accounts', accounts.length],
              ['Frozen accounts', accounts.filter(a => a.frozen).length],
              ['Money held (excluding loans and overdraft)', rupees(accounts.reduce((s, a) => s + Math.max(0, a.balance), 0))],
              ['Credits today', rupees(total('CREDIT'))],
              ['Debits today', rupees(total('DEBIT'))]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
        )}

        {page === 'Open Account' && (
          <form className="panel" onSubmit={create}>
            <label>Account type
              <select value={form.type} onChange={e => setForm({ ...empty, accountNumber: form.accountNumber, holderName: form.holderName, type: e.target.value })}>
                {['SAVINGS', 'SALARY', 'CURRENT', 'LOAN'].map(t => <option key={t}>{t}</option>)}
              </select>
            </label>
            {field('accountNumber', 'Account number')}
            {field('holderName', 'Customer name')}
            {form.type === 'CURRENT' && field('overdraftLimit', 'Overdraft limit', 'number')}
            {form.type === 'LOAN' && field('loanAmount', 'Loan amount', 'number')}
            {form.type === 'LOAN' && field('interestRate', 'Yearly rate (0.10 means 10%)', 'number')}
            <button>Open account</button>
          </form>
        )}

        {page === 'Accounts' && (
          <>
            <input placeholder="Search by name or account number" value={search} onChange={e => setSearch(e.target.value)} />
            <Table head={['Number', 'Customer', 'Type', 'Balance', 'Status', 'Actions']} emptyText="No accounts found."
              rows={shown.map(a => [a.accountNumber, a.holderName, a.type.replace('Account', ''), rupees(a.balance),
                <span className={a.frozen ? 'tag frozen' : 'tag'}>{a.frozen ? 'Frozen' : 'Active'}</span>,
                <>
                  <button onClick={() => run(async () => {
                    setHistory({ account: a, list: sorted(await api(`/accounts/${a.accountNumber}/transactions`)) })
                    setPage('History')
                  })}>History</button>
                  {a.frozen && <button onClick={() => window.confirm('Is KYC verified?') && run(() => api(`/accounts/${a.accountNumber}/activate`, null, 'POST'), 'Account activated')}>Activate</button>}
                </>])} />
          </>
        )}

        {page === 'History' && history && (
          <>
            <button onClick={() => go('Accounts')}>Back to accounts</button>
            <div className="panel">
              <b>{history.account.holderName}</b>
              <div>Account number: {history.account.accountNumber}</div>
              <div>Type: {history.account.type.replace('Account', '')}</div>
              <div>Balance: {rupees(history.account.balance)}</div>
            </div>
            <p>
              <button onClick={() => downloadPdf(history.account, history.list)}>Download PDF</button>
              <button onClick={() => downloadExcel(history.account, history.list)}>Download Excel</button>
              <button onClick={() => downloadWord(history.account, history.list)}>Download Word</button>
            </p>
            <Table head={txHead} rows={txRows(history.list)} emptyText="No transactions yet." />
          </>
        )}

        {page === 'Transactions' && <Transactions api={api} accounts={accounts} run={run} />}

        {page === 'Reports' && <Reports api={api} Table={Table} />}
      </main>
    </div>
  )
}

export default function App() {
  const [session, setSession] = useState(null)
  return session
    ? <Bank session={session} onLogout={() => setSession(null)} />
    : <Login onLogin={setSession} />
}
