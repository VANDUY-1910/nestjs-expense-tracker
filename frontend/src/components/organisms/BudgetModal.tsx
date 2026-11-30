import { useMemo, useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { Button, Icon, Input, Label } from '@/components/atoms'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { BudgetFormValues } from '@/hooks'
import { toNumericAmount } from '@/lib/format'
import { extractApiErrorMessage } from '@/services'
import type { BudgetPeriod, BudgetWithProgress, Category } from '@/types'

interface BudgetModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  categories: Category[]
  initialBudget?: BudgetWithProgress | null
  onSubmit: (values: BudgetFormValues, editingId?: string) => Promise<void>
}

function toDateInput(iso: string): string {
  return iso.slice(0, 10)
}

function defaultMonthRange(): { start: string; end: string } {
  const now = new Date()
  const year = now.getFullYear()
  const month = now.getMonth()
  const start = `${year}-${String(month + 1).padStart(2, '0')}-01`
  const lastDay = new Date(year, month + 1, 0).getDate()
  const end = `${year}-${String(month + 1).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`
  return { start, end }
}

interface BudgetFormProps {
  expenseCategories: Category[]
  initialBudget?: BudgetWithProgress | null
  onCancel: () => void
  onSubmit: (values: BudgetFormValues, editingId?: string) => Promise<void>
}

function BudgetForm({
  expenseCategories,
  initialBudget,
  onCancel,
  onSubmit,
}: BudgetFormProps) {
  const monthDefaults = defaultMonthRange()
  const [categoryId, setCategoryId] = useState(
    initialBudget?.categoryId ?? expenseCategories[0]?.id ?? '',
  )
  const [amount, setAmount] = useState(
    initialBudget ? String(toNumericAmount(initialBudget.amount)) : '3000000',
  )
  const [period, setPeriod] = useState<BudgetPeriod>(
    initialBudget?.period ?? 'MONTHLY',
  )
  const [startDate, setStartDate] = useState(
    initialBudget ? toDateInput(initialBudget.startDate) : monthDefaults.start,
  )
  const [endDate, setEndDate] = useState(
    initialBudget ? toDateInput(initialBudget.endDate) : monthDefaults.end,
  )
  const [alertThreshold, setAlertThreshold] = useState(
    initialBudget ? String(initialBudget.alertThreshold ?? 80) : '80',
  )
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    const parsedAmount = Number(amount)
    if (!categoryId || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Vui lòng chọn danh mục và nhập hạn mức hợp lệ.')
      return
    }

    setSubmitting(true)
    try {
      await onSubmit(
        {
          categoryId,
          amount: parsedAmount,
          period,
          startDate: new Date(`${startDate}T00:00:00.000Z`).toISOString(),
          endDate: new Date(`${endDate}T23:59:59.999Z`).toISOString(),
          alertThreshold: Math.min(100, Math.max(1, Number(alertThreshold) || 80)),
        },
        initialBudget?.id,
      )
      onCancel()
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể lưu hạn mức ngân sách.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div className="space-y-1.5">
        <Label>Danh mục chi tiêu</Label>
        <Select value={categoryId} onValueChange={setCategoryId} disabled={submitting}>
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Chọn danh mục" />
          </SelectTrigger>
          <SelectContent>
            {expenseCategories.map((cat) => (
              <SelectItem key={cat.id} value={cat.id}>
                {cat.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="budget-amount">Hạn mức (VND)</Label>
          <Input
            id="budget-amount"
            type="number"
            min="1000"
            step="50000"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="tabular-nums"
            disabled={submitting}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="budget-threshold">Ngưỡng cảnh báo (%)</Label>
          <Input
            id="budget-threshold"
            type="number"
            min="1"
            max="100"
            value={alertThreshold}
            onChange={(e) => setAlertThreshold(e.target.value)}
            className="tabular-nums"
            disabled={submitting}
            required
          />
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        <div className="space-y-1.5">
          <Label>Chu kỳ</Label>
          <Select
            value={period}
            onValueChange={(v) => setPeriod(v as BudgetPeriod)}
            disabled={submitting}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="WEEKLY">Tuần</SelectItem>
              <SelectItem value="MONTHLY">Tháng</SelectItem>
              <SelectItem value="YEARLY">Năm</SelectItem>
              <SelectItem value="CUSTOM">Tùy chỉnh</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="budget-start">Từ ngày</Label>
          <Input
            id="budget-start"
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="tabular-nums"
            disabled={submitting}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="budget-end">Đến ngày</Label>
          <Input
            id="budget-end"
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="tabular-nums"
            disabled={submitting}
            required
          />
        </div>
      </div>

      {error && (
        <p className="rounded-md bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
          {error}
        </p>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
          Hủy
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting && <Icon icon={Loader2} className="animate-spin" />}
          {initialBudget ? 'Lưu thay đổi' : 'Tạo ngân sách'}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function BudgetModal({
  open,
  onOpenChange,
  categories,
  initialBudget,
  onSubmit,
}: BudgetModalProps) {
  const expenseCategories = useMemo(
    () => categories.filter((c) => c.type === 'EXPENSE'),
    [categories],
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {initialBudget ? 'Chỉnh sửa hạn mức chi tiêu' : 'Thiết lập hạn mức mới'}
          </DialogTitle>
          <DialogDescription>
            Hệ thống sẽ cảnh báo khi chi tiêu vượt ngưỡng (mặc định 80%).
          </DialogDescription>
        </DialogHeader>

        {open && (
          <BudgetForm
            key={initialBudget?.id ?? 'new-budget'}
            expenseCategories={expenseCategories}
            initialBudget={initialBudget}
            onCancel={() => onOpenChange(false)}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
