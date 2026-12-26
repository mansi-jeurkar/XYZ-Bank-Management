import { useState } from 'react'

const TABS = ['Deposit', 'Withdraw', 'Transfer']
const rupees = n => '₹' + Number(n).toLocaleString('en-IN', { minimumFractionDigits: 2 })

export default function Transactions({ api, accounts, run }) {
  const [tab, setTab] = useState('Deposit')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('')
  const [slip, setSlip] = useState(null)

  const find = n => accounts.find(a => a.accountNumber === n.trim())
  const account = find(from)
  const receiver = find(to)
  const transfer = tab === 'Transfer'
  const ready = account && Number(amount) > 0 && (!transfer || (receiver && receiver !== account))

  const clear = () => { setFrom(''); setTo(''); setAmount('') }
  const change = t => { setTab(t); setSlip(null); clear() }

  const details = (number, a) => number && (a
    ? <p className="customer"><b>{a.holderName}</b><br />Balance {rupees(a.balance)}{a.frozen && ', account frozen'}</p>
    : <p className="customer">No account with this number</p>)

  const submit = e => {
    e.preventDefault()
    const target = transfer ? ` to ${receiver.holderName}` : ''
    if (!window.confirm(`${tab} ${rupees(amount)}, ${account.holderName}${target}?`)) return
    setSlip(null)
    run(async () => {
      const number = account.accountNumber
      if (transfer) await api('/transfer', { from: number, to: receiver.accountNumber, amount }, 'POST')
      else await api(`/accounts/${number}/${tab.toLowerCase()}`, { amount }, 'POST')
      const list = await api(`/accounts/${number}/transactions`)
      const last = list.sort((a, b) => b.dateTime.localeCompare(a.dateTime))[0]
      setSlip({ ...last, kind: tab, name: account.holderName, number,
        to: transfer ? `${receiver.holderName} (${receiver.accountNumber})` : '' })
      clear()
    }, `${tab} successful`)
  }

  return (
    <>
      <div className="tabs">
        {TABS.map(t => <button type="button" key={t} className={t === tab ? 'on' : ''} onClick={() => change(t)}>{t}</button>)}
      </div>
      <form className="panel" onSubmit={submit}>
        <label>{transfer ? 'From account' : 'Account number'}
          <input value={from} onChange={e => setFrom(e.target.value)} />
        </label>
        {details(from, account)}
        {transfer && <label>To account<input value={to} onChange={e => setTo(e.target.value)} /></label>}
        {transfer && details(to, receiver)}
        <label>Amount<input type="number" step="0.01" value={amount} onChange={e => setAmount(e.target.value)} /></label>
        <button disabled={!ready}>{tab}</button>
      </form>
      {slip && (
        <div className="slip">
          <h3>XYZ Bank {slip.kind.toLowerCase()} slip</h3>
          <p>{new Date(slip.dateTime).toLocaleString('en-IN')}</p>
          <p>{slip.name} ({slip.number})</p>
          {slip.to && <p>To {slip.to}</p>}
          <p>Amount {rupees(slip.amount)}</p>
          <p>Balance {rupees(slip.balanceAfter)}</p>
          <p className="small">ID {slip.transactionId}</p>
          <button onClick={() => window.print()}>Print slip</button>
        </div>
      )}
    </>
  )
}
