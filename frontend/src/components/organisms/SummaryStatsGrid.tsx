import { ArrowDownLeft, ArrowUpRight, Wallet } from 'lucide-react'
import { FinanceStatCard } from '@/components/molecules'
import type { DashboardSummary } from '@/types'

interface SummaryStatsGridProps {
  summary: DashboardSummary
}

export function SummaryStatsGrid({ summary }: SummaryStatsGridProps) {
  return (
    <section aria-label="Thống kê tổng quan" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      <FinanceStatCard
        title="Tổng số dư"
        amount={summary.totalBalance}
        icon={Wallet}
        subtitle={`Tổng hợp từ ${summary.walletCount} ví hoạt động`}
        emphasis
      />

      <FinanceStatCard
        title="Thu tháng"
        amount={summary.monthlyIncome}
        icon={ArrowDownLeft}
        subtitle="So với tháng trước"
        changePercent={summary.incomeChangePercent}
        tone="income"
      />

      <FinanceStatCard
        title="Chi tháng"
        amount={summary.monthlyExpense}
        icon={ArrowUpRight}
        subtitle="So với tháng trước"
        changePercent={summary.expenseChangePercent}
        tone="expense"
      />
    </section>
  )
}
