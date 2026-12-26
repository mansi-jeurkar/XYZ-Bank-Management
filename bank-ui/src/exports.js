import { jsPDF } from 'jspdf'
import autoTable from 'jspdf-autotable'

const HEAD = ['Date', 'Type', 'Amount (Rs)', 'Balance (Rs)']

const rows = list => list.map(t => [
  new Date(t.dateTime).toLocaleString('en-IN'), t.type,
  Number(t.amount).toFixed(2), Number(t.balanceAfter).toFixed(2),
])

const info = a => [['Account number', a.accountNumber], ['Account holder', a.holderName],
  ['Account type', a.type.replace('Account', '')]]

function save(content, type, name) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob(['\ufeff', content], { type }))
  link.download = name
  link.click()
  URL.revokeObjectURL(link.href)
}

// data = { title, info: [[label, value]], head, body, file }
export function toPdf({ title, info, head, body, file }) {
  const doc = new jsPDF({ orientation: head.length > 4 ? 'landscape' : 'portrait' })
  doc.setFontSize(16)
  doc.text(title, 14, 16)
  doc.setFontSize(11)
  info.forEach(([k, v], i) => doc.text(`${k}: ${v}`, 14, 26 + i * 6))
  autoTable(doc, { head: [head], body, startY: 28 + info.length * 6 })
  doc.save(`${file}.pdf`)
}

export function toExcel({ info, head, body, file }) {
  const cell = v => {
    let s = String(v)
    if (/^[=+@\t\r]/.test(s) || /^-\D/.test(s)) s = "'" + s
    return `"${s.replace(/"/g, '""')}"`
  }
  const csv = [...info, [], head, ...body].map(r => r.map(cell).join(',')).join('\r\n')
  save(csv, 'text/csv', `${file}.csv`)
}

export function toWord({ title, info, head, body, file }) {
  const safe = v => String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  const tr = (r, tag = 'td') => `<tr>${r.map(c => `<${tag}>${safe(c)}</${tag}>`).join('')}</tr>`
  const html = `<html><head><meta charset="utf-8"></head><body><h2>${safe(title)}</h2>
    ${info.map(([k, v]) => `<p><b>${k}:</b> ${safe(v)}</p>`).join('')}
    <table border="1" cellpadding="6" style="border-collapse:collapse">
    ${tr(head, 'th')}${body.map(r => tr(r)).join('')}</table></body></html>`
  save(html, 'application/msword', `${file}.doc`)
}

const history = (a, list) => ({ title: 'XYZ Bank - Transaction History', info: info(a),
  head: HEAD, body: rows(list), file: `history-${a.accountNumber}` })

export const downloadPdf = (a, list) => toPdf(history(a, list))
export const downloadExcel = (a, list) => toExcel(history(a, list))
export const downloadWord = (a, list) => toWord(history(a, list))
