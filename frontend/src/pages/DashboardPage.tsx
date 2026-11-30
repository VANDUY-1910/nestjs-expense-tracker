import { useMemo } from 'react'
import {
  ExpenseCategoryPieChart,
  IncomeExpenseBarChart,
  RecentTransactionsCard,
  SummaryStatsGrid,
} from '@/components/organisms'
import type {
  CategorySpendingItem,
  DashboardSummary,
  MonthlyCashflowPoint,
  Transaction,
} from '@/types'

interface DashboardPageProps {
  summary: DashboardSummary
  cashflow6Months: MonthlyCashflowPoint[]
  categorySpending: CategorySpendingItem[]
  recentTransactions: Transaction[]
  searchQuery?: string
  onViewAllTransactions: () => void
}

export function DashboardPage({
  summary,
  cashflow6Months,
  categorySpending,
  recentTransactions,
  searchQuery = '',
  onViewAllTransactions,
}: DashboardPageProps) {
  const filteredTransactions = useMemo(() => {
    const keyword = searchQuery.trim().toLowerCase()
    if (!keyword) {
      return recentTransactions
    }

    return recentTransactions.filter((tx) => {
      const noteMatch = tx.note?.toLowerCase().includes(keyword) ?? false
      const categoryMatch = tx.category?.name.toLowerCase().includes(keyword) ?? false
      const walletMatch = tx.wallet?.name.toLowerCase().includes(keyword) ?? false
      return noteMatch || categoryMatch || walletMatch
    })
  }, [recentTransactions, searchQuery])

  return (
    <div className="space-y-6">
      <SummaryStatsGrid summary={summary} />

      <section
        aria-label="Biểu đồ phân tích dòng tiền"
        className="grid grid-cols-1 gap-6 lg:grid-cols-12"
      >
        <div className="lg:col-span-7">
          <IncomeExpenseBarChart data={cashflow6Months} />
        </div>
        <div className="lg:col-span-5">
          <ExpenseCategoryPieChart items={categorySpending} />
        </div>
      </section>

      <section aria-label="Giao dịch gần đây">
        <RecentTransactionsCard
          transactions={filteredTransactions}
          onViewAll={onViewAllTransactions}
        />
      </section>
    </div>
  )
}
