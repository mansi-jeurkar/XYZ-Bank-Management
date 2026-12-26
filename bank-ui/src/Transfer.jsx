import { useState } from 'react'

export default function Transfer({ api, accounts, run }) {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [amount, setAmount] = useState('')

  const find = n => accounts.find(a => a.accountNumber === n.trim())
  const sender = find(from)
  const receiver = find(to)
  const ready = sender && receiver && sender !== receiver && Number(amount) > 0

  const who = (number, account) => number && (
    <p className="customer">
      {account ? `${account.holderName}, balance Rs ${account.balance}` : 'No account with this number'}
    </p>
  )

  const send = e => {
    e.preventDefault()
    if (!window.confirm(`Transfer Rs ${amount} from ${sender.holderName} to ${receiver.holderName}?`)) return
    run(async () => {
      await api('/transfer', { from: sender.accountNumber, to: receiver.accountNumber, amount }, 'POST')
      setFrom('')
      setTo('')
      setAmount('')
    }, 'Transfer successful')
  }

  return (
    <form className="panel" onSubmit={send}>
      <label>From account<input value={from} onChange={e => setFrom(e.target.value)} /></label>
      {who(from, sender)}
      <label>To account<input value={to} onChange={e => setTo(e.target.value)} /></label>
      {who(to, receiver)}
      <label>Amount<input type="number" value={amount} onChange={e => setAmount(e.target.value)} /></label>
      <button disabled={!ready}>Transfer</button>
    </form>
  )
}
