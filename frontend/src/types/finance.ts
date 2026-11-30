export type WalletType =
  | 'CASH'
  | 'BANK'
  | 'E_WALLET'
  | 'CREDIT_CARD'
  | 'SAVINGS'
  | 'OTHER'

export type CategoryType = 'INCOME' | 'EXPENSE'

export type TransactionType = 'INCOME' | 'EXPENSE' | 'TRANSFER'

export type BudgetPeriod = 'WEEKLY' | 'MONTHLY' | 'YEARLY' | 'CUSTOM'

/** Giá trị tiền tệ trả về từ Prisma Decimal (number ở mock, string/number từ JSON API) */
export type DecimalAmount = number | string

export interface User {
  id: string
  email: string
  fullName: string | null
  avatarUrl: string | null
  defaultCurrency: string
  isActive: boolean
  createdAt: string
  updatedAt: string
}

export interface Wallet {
  id: string
  userId: string
  name: string
  type: WalletType
  currency: string
  initialBalance: DecimalAmount
  balance: DecimalAmount
  icon: string | null
  color: string | null
  isArchived: boolean
  createdAt: string
  updatedAt: string
}

export interface Category {
  id: string
  userId: string | null
  name: string
  type: CategoryType
  icon: string | null
  color: string | null
  isDefault: boolean
  createdAt: string
  updatedAt: string
}

export type TransactionWalletSummary = Pick<Wallet, 'id' | 'name' | 'currency' | 'type'>
export type TransactionCategorySummary = Pick<
  Category,
  'id' | 'name' | 'type' | 'icon' | 'color'
>

export interface Transaction {
  id: string
  userId: string
  walletId: string
  destinationWalletId: string | null
  categoryId: string | null
  type: TransactionType
  amount: DecimalAmount
  note: string | null
  transactionDate: string
  createdAt: string
  updatedAt: string
  wallet?: TransactionWalletSummary
  destinationWallet?: TransactionWalletSummary | null
  category?: TransactionCategorySummary | null
}

export interface Budget {
  id: string
  userId: string
  categoryId: string
  amount: DecimalAmount
  period: BudgetPeriod
  startDate: string
  endDate: string
  alertThreshold: number | null
  createdAt: string
  updatedAt: string
  category?: TransactionCategorySummary
}

export interface BudgetWithProgress extends Budget {
  spentAmount: DecimalAmount
  remainingAmount: DecimalAmount
  usagePercentage: number
  isExceeded: boolean
  isAlertTriggered: boolean
}

export interface DashboardSummary {
  totalBalance: number
  monthlyIncome: number
  monthlyExpense: number
  incomeChangePercent: number
  expenseChangePercent: number
  walletCount: number
  currency: string
}

export interface MonthlyCashflowPoint {
  month: string
  income: number
  expense: number
}

export interface CategorySpendingItem {
  categoryId: string
  name: string
  icon: string
  color: string
  amount: number
  percentage: number
}
