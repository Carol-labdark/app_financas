'use client'

import { Transaction } from '@/lib/types'
import { formatCurrency } from '@/lib/utils/currency'
import { CATEGORY_COLORS } from '@/lib/constants'
import { createClient } from '@/lib/supabase/client'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { MoreHorizontal, Pencil, Trash2 } from 'lucide-react'
import { format, parseISO } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface TransactionListProps {
  transactions: Transaction[]
  onEdit: (t: Transaction) => void
  onDeleted: () => void
}

export default function TransactionList({
  transactions,
  onEdit,
  onDeleted,
}: TransactionListProps) {
  async function handleDelete(id: string) {
    if (!confirm('Excluir esta transação?')) return
    const supabase = createClient()
    await supabase.from('transactions').delete().eq('id', id)
    onDeleted()
  }

  if (transactions.length === 0) {
    return (
      <div className="text-center py-16 text-slate-400">
        <p className="text-sm">Nenhuma transação encontrada.</p>
        <p className="text-xs mt-1">Adicione sua primeira transação acima.</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {transactions.map((t) => (
        <div
          key={t.id}
          className="flex items-center gap-3 p-3 bg-white rounded-xl border border-slate-100 hover:border-slate-200 transition-colors"
        >
          {/* Color dot */}
          <div
            className="w-2.5 h-2.5 rounded-full flex-shrink-0"
            style={{ backgroundColor: CATEGORY_COLORS[t.category] || '#94a3b8' }}
          />

          {/* Description + category */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-slate-800 truncate">{t.description}</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Badge
                variant="secondary"
                className="text-xs py-0 px-1.5 h-4"
                style={{
                  backgroundColor: `${CATEGORY_COLORS[t.category]}20`,
                  color: CATEGORY_COLORS[t.category] || '#64748b',
                  border: 'none',
                }}
              >
                {t.category}
              </Badge>
              <span className="text-xs text-slate-400">
                {format(parseISO(t.date), "dd/MM/yyyy", { locale: ptBR })}
              </span>
            </div>
          </div>

          {/* Amount */}
          <span
            className={`text-sm font-semibold tabular-nums flex-shrink-0 ${
              t.type === 'income' ? 'text-emerald-600' : 'text-red-500'
            }`}
          >
            {t.type === 'income' ? '+' : '-'} {formatCurrency(t.amount)}
          </span>

          {/* Actions */}
          <DropdownMenu>
            <DropdownMenuTrigger className="flex-shrink-0 h-7 w-7 inline-flex items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 transition-colors">
              <MoreHorizontal className="h-4 w-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(t)} className="gap-2">
                <Pencil className="h-3.5 w-3.5" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleDelete(t.id)}
                className="gap-2 text-red-600 focus:text-red-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Excluir
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      ))}
    </div>
  )
}
