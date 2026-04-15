'use client'

import { useState, useEffect } from 'react'
import { Transaction, TransactionFormData, TransactionType, Category } from '@/lib/types'
import { INCOME_CATEGORIES, EXPENSE_CATEGORIES } from '@/lib/constants'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { format } from 'date-fns'

interface TransactionFormProps {
  open: boolean
  onClose: () => void
  onSaved: () => void
  transaction?: Transaction | null
}

const defaultForm: TransactionFormData = {
  description: '',
  amount: '',
  type: 'expense',
  category: 'Alimentação',
  date: format(new Date(), 'yyyy-MM-dd'),
}

export default function TransactionForm({
  open,
  onClose,
  onSaved,
  transaction,
}: TransactionFormProps) {
  const [form, setForm] = useState<TransactionFormData>(defaultForm)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (transaction) {
      setForm({
        description: transaction.description,
        amount: transaction.amount.toString(),
        type: transaction.type,
        category: transaction.category,
        date: transaction.date,
      })
    } else {
      setForm(defaultForm)
    }
    setError('')
  }, [transaction, open])

  const categories = form.type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES

  function handleTypeChange(type: TransactionType) {
    const cats = type === 'income' ? INCOME_CATEGORIES : EXPENSE_CATEGORIES
    setForm((f) => ({ ...f, type, category: cats[0] }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')

    const amount = parseFloat(form.amount.replace(',', '.'))
    if (!amount || amount <= 0) {
      setError('Informe um valor válido.')
      return
    }

    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      setError('Usuário não autenticado.')
      setLoading(false)
      return
    }

    const payload = {
      description: form.description.trim(),
      amount,
      type: form.type,
      category: form.category,
      date: form.date,
      user_id: user.id,
    }

    let result
    if (transaction) {
      result = await supabase
        .from('transactions')
        .update(payload)
        .eq('id', transaction.id)
    } else {
      result = await supabase.from('transactions').insert(payload)
    }

    if (result.error) {
      setError('Erro ao salvar transação. Tente novamente.')
      setLoading(false)
      return
    }

    setLoading(false)
    onSaved()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {transaction ? 'Editar transação' : 'Nova transação'}
          </DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 text-red-600 text-sm px-3 py-2 rounded-lg border border-red-200">
              {error}
            </div>
          )}

          {/* Tipo */}
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => handleTypeChange('income')}
              className={`py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                form.type === 'income'
                  ? 'bg-emerald-100 text-emerald-700 ring-2 ring-emerald-400'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              Receita
            </button>
            <button
              type="button"
              onClick={() => handleTypeChange('expense')}
              className={`py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                form.type === 'expense'
                  ? 'bg-red-100 text-red-600 ring-2 ring-red-400'
                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
              }`}
            >
              Despesa
            </button>
          </div>

          {/* Descrição */}
          <div className="space-y-1.5">
            <Label htmlFor="description">Descrição</Label>
            <Input
              id="description"
              placeholder="Ex: Almoço, Salário..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              required
            />
          </div>

          {/* Valor */}
          <div className="space-y-1.5">
            <Label htmlFor="amount">Valor (R$)</Label>
            <Input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0,00"
              value={form.amount}
              onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
              required
            />
          </div>

          {/* Categoria */}
          <div className="space-y-1.5">
            <Label>Categoria</Label>
            <Select
              value={form.category}
              onValueChange={(v) => setForm((f) => ({ ...f, category: v as Category }))}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Data */}
          <div className="space-y-1.5">
            <Label htmlFor="date">Data</Label>
            <Input
              id="date"
              type="date"
              value={form.date}
              onChange={(e) => setForm((f) => ({ ...f, date: e.target.value }))}
              required
            />
          </div>

          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={onClose} disabled={loading}>
              Cancelar
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Salvando...' : transaction ? 'Salvar' : 'Adicionar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
