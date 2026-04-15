import { Transaction } from '../types'
import { formatCurrency } from './currency'

export function exportToCSV(transactions: Transaction[], filename = 'transacoes.csv') {
  const headers = ['Data', 'Descrição', 'Tipo', 'Categoria', 'Valor']

  const rows = transactions.map((t) => [
    t.date,
    `"${t.description.replace(/"/g, '""')}"`,
    t.type === 'income' ? 'Receita' : 'Despesa',
    t.category,
    formatCurrency(t.amount),
  ])

  const csvContent = [headers.join(';'), ...rows.map((r) => r.join(';'))].join('\n')
  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)

  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  URL.revokeObjectURL(url)
}
