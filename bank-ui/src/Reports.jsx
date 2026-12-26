import { useEffect, useState } from 'react'
import { toPdf, toExcel, toWord } from './exports'

const money = n => Number(n).toFixed(2)

export default function Reports({ api, Table }) {
  const today = new Date().toLocaleDateString('en-CA') // yyyy-mm-dd
  const [mode, setMode] = useState('day')
  const [day, setDay] = useState(today)
  const [month, setMonth] = useState(today.slice(0, 7))
  const [year, setYear] = useState(today.slice(0, 4))
  const [list, setList] = useState([])
  const [error, setError] = useState('')

  let from = day, to = day, period = day
  if (mode === 'month' && month) {
    const [y, m] = month.split('-').map(Number)
    from = `${month}-01`
    to = `${month}-${new Date(y, m, 0).getDate()}`
    period = month
  }
  if (mode === 'year') {
    from = `${year}-01-01`
    to = `${year}-12-31`
    period = year
  }

  useEffect(() => {
    let active = true
    setList([])
    setError('')
    if (!period || (mode === 'year' && year.length !== 4)) return
    api(`/report?from=${from}&to=${to}`)
      .then(data => active && setList(data))
      .catch(e => active && setError(e.message))
    return () => { active = false }
  }, [from, to])

  const head = ['Date', 'Account', 'Holder name', 'Type', 'Amount (Rs)', 'Balance (Rs)']
  const body = list.map(t => [new Date(t.dateTime).toLocaleString('en-IN'), t.accountNumber,
    t.holderName, t.type, money(t.amount), money(t.balanceAfter)])
  const total = type => money(list.filter(t => t.type === type).reduce((s, t) => s + Number(t.amount), 0))
  const data = {
    title: 'XYZ Bank - Transaction Report',
    info: [['Period', period], ['Transactions', list.length],
      ['Total credit (Rs)', total('CREDIT')], ['Total debit (Rs)', total('DEBIT')]],
    head, body, file: `report-${period}`,
  }

  return (
    <>
      <div className="toolbar">
        <div className="filters">
          <select aria-label="Filter by" value={mode} onChange={e => setMode(e.target.value)}>
            <option value="day">Day</option>
            <option value="month">Month</option>
            <option value="year">Year</option>
          </select>
          {mode === 'day' && <input aria-label="Date" type="date" value={day} onChange={e => setDay(e.target.value)} />}
          {mode === 'month' && <input aria-label="Month" type="month" value={month} onChange={e => setMonth(e.target.value)} />}
          {mode === 'year' && <input aria-label="Year" type="number" value={year} onChange={e => setYear(e.target.value)} />}
        </div>
        <div className="downloads">
          <button disabled={!list.length} onClick={() => toPdf(data)}>PDF</button>
          <button disabled={!list.length} onClick={() => toExcel(data)}>Excel</button>
          <button disabled={!list.length} onClick={() => toWord(data)}>Word</button>
        </div>
      </div>
      {error && <p className="msg bad">{error}</p>}
      <p className="summary">{list.length} transactions, credit Rs {total('CREDIT')}, debit Rs {total('DEBIT')}</p>
      <Table head={head} rows={body} emptyText="No transactions for this period." />
    </>
  )
}
