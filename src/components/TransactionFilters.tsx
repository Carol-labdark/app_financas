'use client'

import { CATEGORIES, MONTHS } from '@/lib/constants'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Search } from 'lucide-react'

export interface Filters {
  search: string
  month: string
  year: string
  category: string
  type: string
}

interface TransactionFiltersProps {
  filters: Filters
  onChange: (filters: Filters) => void
}

const currentYear = new Date().getFullYear()
const years = Array.from({ length: 5 }, (_, i) => String(currentYear - i))

export default function TransactionFilters({ filters, onChange }: TransactionFiltersProps) {
  function update(key: keyof Filters, value: string | null) {
    onChange({ ...filters, [key]: value ?? '' })
  }

  return (
    <div className="flex flex-col sm:flex-row gap-2">
      {/* Search */}
      <div className="relative flex-1">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          placeholder="Buscar por descrição..."
          value={filters.search}
          onChange={(e) => update('search', e.target.value)}
          className="pl-9"
        />
      </div>

      {/* Month */}
      <Select value={filters.month} onValueChange={(v) => update('month', v)}>
        <SelectTrigger className="w-full sm:w-[140px]">
          <SelectValue placeholder="Mês" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos os meses</SelectItem>
          {MONTHS.map((m, i) => (
            <SelectItem key={m} value={String(i + 1).padStart(2, '0')}>
              {m}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Year */}
      <Select value={filters.year} onValueChange={(v) => update('year', v)}>
        <SelectTrigger className="w-full sm:w-[110px]">
          <SelectValue placeholder="Ano" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos</SelectItem>
          {years.map((y) => (
            <SelectItem key={y} value={y}>
              {y}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Category */}
      <Select value={filters.category} onValueChange={(v) => update('category', v)}>
        <SelectTrigger className="w-full sm:w-[150px]">
          <SelectValue placeholder="Categoria" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todas</SelectItem>
          {CATEGORIES.map((cat) => (
            <SelectItem key={cat} value={cat}>
              {cat}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {/* Type */}
      <Select value={filters.type} onValueChange={(v) => update('type', v)}>
        <SelectTrigger className="w-full sm:w-[130px]">
          <SelectValue placeholder="Tipo" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos</SelectItem>
          <SelectItem value="income">Receitas</SelectItem>
          <SelectItem value="expense">Despesas</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}
