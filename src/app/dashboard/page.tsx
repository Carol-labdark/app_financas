'use client'

import { useEffect, useState, useCallback } from 'react'
import { Transaction, DashboardSummary } from '@/lib/types'
import { createClient } from '@/lib/supabase/client'
import { exportToCSV } from '@/lib/utils/csv'
import SummaryCards from '@/components/SummaryCards'
import CategoryChart from '@/components/CategoryChart'
import TransactionList from '@/components/TransactionList'
import TransactionForm from '@/components/TransactionForm'
import TransactionFilters, { Filters } from '@/components/TransactionFilters'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Plus, Download, RefreshCw } from 'lucide-react'

const currentDate = new Date()
const currentMonth = String(currentDate.getMonth() + 1).padStart(2, '0')
const currentYear = String(currentDate.getFullYear())

const defaultFilters: Filters = {
  search: '',
  month: currentMonth,
  year: currentYear,
  category: 'all',
  type: 'all',
}

export default function DashboardPage() {
  const [allTransactions, setAllTransactions] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [formOpen, setFormOpen] = useState(false)
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null)
  const [filters, setFilters] = useState<Filters>(defaultFilters)

  const fetchTransactions = useCallback(async () => {
    setLoading(true)
    const supabase = createClient()
    const { data, error } = await supabase
      .from('transactions')
      .select('*')
      .order('date', { ascending: false })
      .order('created_at', { ascending: false })

    if (!error && data) {
      setAllTransactions(data as Transaction[])
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    fetchTransactions()
  }, [fetchTransactions])

  // Apply filters client-side
  const filteredTransactions = allTransactions.filter((t) => {
    if (filters.search && !t.description.toLowerCase().includes(filters.search.toLowerCase())) {
      return false
    }
    if (filters.month !== 'all' || filters.year !== 'all') {
      const [year, month] = t.date.split('-')
      if (filters.month !== 'all' && month !== filters.month) return false
      if (filters.year !== 'all' && year !== filters.year) return false
    }
    if (filters.category !== 'all' && t.category !== filters.category) return false
    if (filters.type !== 'all' && t.type !== filters.type) return false
    return true
  })

  // Summary from filtered transactions
  const summary: DashboardSummary = filteredTransactions.reduce(
    (acc, t) => {
      if (t.type === 'income') acc.totalIncome += t.amount
      else acc.totalExpense += t.amount
      acc.balance = acc.totalIncome - acc.totalExpense
      return acc
    },
    { totalIncome: 0, totalExpense: 0, balance: 0 }
  )

  function handleEdit(t: Transaction) {
    setEditingTransaction(t)
    setFormOpen(true)
  }

  function handleNewTransaction() {
    setEditingTransaction(null)
    setFormOpen(true)
  }

  function handleFormClose() {
    setFormOpen(false)
    setEditingTransaction(null)
  }

  function handleExportCSV() {
    exportToCSV(filteredTransactions)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            {filteredTransactions.length} transaç{filteredTransactions.length !== 1 ? 'ões' : 'ão'} encontrada{filteredTransactions.length !== 1 ? 's' : ''}
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={fetchTransactions} className="gap-1.5">
            <RefreshCw className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Atualizar</span>
          </Button>
          <Button variant="outline" size="sm" onClick={handleExportCSV} className="gap-1.5" disabled={filteredTransactions.length === 0}>
            <Download className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Exportar CSV</span>
          </Button>
          <Button size="sm" onClick={handleNewTransaction} className="gap-1.5">
            <Plus className="h-4 w-4" />
            Nova transação
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <SummaryCards summary={summary} />

      {/* Chart + Transactions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-1">
          <CategoryChart transactions={filteredTransactions} />
        </div>

        {/* Transactions */}
        <div className="lg:col-span-2">
          <Card className="border-0 shadow-sm bg-white">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-semibold text-slate-700">
                Transações
              </CardTitle>
              {/* Filters */}
              <div className="mt-2">
                <TransactionFilters filters={filters} onChange={setFilters} />
              </div>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="flex items-center justify-center py-16">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600" />
                </div>
              ) : (
                <TransactionList
                  transactions={filteredTransactions}
                  onEdit={handleEdit}
                  onDeleted={fetchTransactions}
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Transaction Form Modal */}
      <TransactionForm
        open={formOpen}
        onClose={handleFormClose}
        onSaved={fetchTransactions}
        transaction={editingTransaction}
      />
    </div>
  )
}
