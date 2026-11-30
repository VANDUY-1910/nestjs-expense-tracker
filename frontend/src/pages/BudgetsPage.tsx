import { useMemo, useState } from 'react'
import { AlertTriangle, PiggyBank, Plus } from 'lucide-react'
import { Button, CurrencyText, Icon } from '@/components/atoms'
import { BudgetCard } from '@/components/molecules'
import { BudgetModal } from '@/components/organisms'
import type { BudgetFormValues } from '@/hooks'
import { toNumericAmount } from '@/lib/format'
import { extractApiErrorMessage } from '@/services'
import type { BudgetWithProgress, Category } from '@/types'

interface BudgetsPageProps {
  budgets: BudgetWithProgress[]
  categories: Category[]
  onSaveBudget: (values: BudgetFormValues, editingId?: string) => Promise<void>
  onDeleteBudget: (id: string) => Promise<void>
}

export function BudgetsPage({
  budgets,
  categories,
  onSaveBudget,
  onDeleteBudget,
}: BudgetsPageProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingBudget, setEditingBudget] = useState<BudgetWithProgress | null>(null)
  const [error, setError] = useState<string | null>(null)

  const summary = useMemo(() => {
    const totalLimit = budgets.reduce((sum, b) => sum + toNumericAmount(b.amount), 0)
    const totalSpent = budgets.reduce(
      (sum, b) => sum + toNumericAmount(b.spentAmount),
      0,
    )
    const warningCount = budgets.filter(
      (b) => b.isAlertTriggered || b.isExceeded,
    ).length

    return { totalLimit, totalSpent, warningCount }
  }, [budgets])

  const handleOpenCreate = () => {
    setEditingBudget(null)
    setModalOpen(true)
  }

  const handleOpenEdit = (budget: BudgetWithProgress) => {
    setEditingBudget(budget)
    setModalOpen(true)
  }

  const handleDelete = async (id: string) => {
    setError(null)
    try {
      await onDeleteBudget(id)
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể xóa ngân sách.'))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-border bg-card p-5 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <Icon icon={PiggyBank} className="size-5" />
            </span>
            <div>
              <p className="text-xs text-muted-foreground">Tổng hạn mức tháng</p>
              <CurrencyText
                amount={summary.totalLimit}
                className="text-lg font-semibold text-foreground"
              />
            </div>
          </div>

          <div>
            <p className="text-xs text-muted-foreground">Tổng đã chi theo ngân sách</p>
            <CurrencyText
              amount={summary.totalSpent}
              className="text-lg font-semibold text-foreground"
            />
          </div>

          {summary.warningCount > 0 && (
            <div className="inline-flex items-center gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-800">
              <Icon icon={AlertTriangle} className="size-4 text-amber-600" />
              <span className="tabular-nums">
                {summary.warningCount} danh mục vượt ngưỡng cảnh báo 80%
              </span>
            </div>
          )}
        </div>

        <Button onClick={handleOpenCreate}>
          <Icon icon={Plus} />
          Tạo ngân sách
        </Button>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      {budgets.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-14 text-center">
          <Icon icon={PiggyBank} className="mb-2 size-7 text-muted-foreground" />
          <p className="text-sm font-semibold text-foreground">
            Chưa có hạn mức chi tiêu nào
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Thiết lập ngân sách cho từng danh mục để kiểm soát chi tiêu hàng tháng.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {budgets.map((budget) => (
            <BudgetCard
              key={budget.id}
              budget={budget}
              onEdit={handleOpenEdit}
              onDelete={(id) => void handleDelete(id)}
            />
          ))}
        </div>
      )}

      <BudgetModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        categories={categories}
        initialBudget={editingBudget}
        onSubmit={onSaveBudget}
      />
    </div>
  )
}
