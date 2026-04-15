export type TransactionType = 'income' | 'expense'

export type Category =
  | 'Alimentação'
  | 'Transporte'
  | 'Moradia'
  | 'Lazer'
  | 'Saúde'
  | 'Educação'
  | 'Salário'
  | 'Freelance'
  | 'Outros'

export interface Transaction {
  id: string
  user_id: string
  description: string
  amount: number
  type: TransactionType
  category: Category
  date: string
  created_at: string
}

export interface TransactionFormData {
  description: string
  amount: string
  type: TransactionType
  category: Category
  date: string
}

export interface DashboardSummary {
  totalIncome: number
  totalExpense: number
  balance: number
}
