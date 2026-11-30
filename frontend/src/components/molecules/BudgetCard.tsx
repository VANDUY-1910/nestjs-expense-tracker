import { AlertTriangle, CheckCircle2, Pencil, Trash2 } from 'lucide-react'
import {
  Badge,
  BudgetProgressBar,
  Button,
  CategoryIcon,
  CurrencyText,
  Icon,
} from '@/components/atoms'
import { Card, CardContent } from '@/components/ui/card'
import { formatShortDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { BudgetPeriod, BudgetWithProgress } from '@/types'

const PERIOD_LABELS: Record<BudgetPeriod, string> = {
  WEEKLY: 'Hàng tuần',
  MONTHLY: 'Hàng tháng',
  YEARLY: 'Hàng năm',
  CUSTOM: 'Tùy chỉnh',
}

interface BudgetCardProps {
  budget: BudgetWithProgress
  onEdit: (budget: BudgetWithProgress) => void
  onDelete: (id: string) => void
}

export function BudgetCard({ budget, onEdit, onDelete }: BudgetCardProps) {
  const threshold = budget.alertThreshold ?? 80
  const isExceeded = budget.isExceeded
  const isWarning = !isExceeded && budget.usagePercentage >= threshold

  return (
    <Card
      className={cn(
        'border py-5 shadow-none',
        isExceeded
          ? 'border-rose-300 bg-rose-50/25'
          : isWarning
            ? 'border-amber-300 bg-amber-50/25'
            : 'border-border',
      )}
    >
      <CardContent className="space-y-4 px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <CategoryIcon
              iconName={budget.category?.icon}
              color={budget.category?.color}
            />
            <div className="min-w-0">
              <h3 className="truncate text-sm font-semibold text-foreground">
                {budget.category?.name ?? 'Danh mục'}
              </h3>
              <p className="text-xs text-muted-foreground tabular-nums">
                {PERIOD_LABELS[budget.period]} · {formatShortDate(budget.startDate)} –{' '}
                {formatShortDate(budget.endDate)}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onEdit(budget)}
              aria-label="Sửa ngân sách"
            >
              <Icon icon={Pencil} className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onDelete(budget.id)}
              aria-label="Xóa ngân sách"
              className="text-muted-foreground hover:text-destructive"
            >
              <Icon icon={Trash2} className="size-3.5" />
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-baseline justify-between gap-2 text-sm">
            <div>
              <span className="text-xs text-muted-foreground">Đã chi: </span>
              <CurrencyText
                amount={budget.spentAmount}
                className={cn(
                  'font-semibold',
                  isExceeded
                    ? 'text-rose-600'
                    : isWarning
                      ? 'text-amber-700'
                      : 'text-foreground',
                )}
              />
            </div>
            <div className="text-right">
              <span className="text-xs text-muted-foreground">Hạn mức: </span>
              <CurrencyText amount={budget.amount} className="font-semibold" />
            </div>
          </div>

          <BudgetProgressBar
            percentage={budget.usagePercentage}
            threshold={threshold}
          />

          <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
            <span className="font-medium tabular-nums text-muted-foreground">
              Đã dùng {budget.usagePercentage.toFixed(1)}% (ngưỡng {threshold}%)
            </span>

            {isExceeded ? (
              <Badge
                variant="outline"
                className="gap-1 border-rose-200 bg-rose-50 text-rose-700"
              >
                <Icon icon={AlertTriangle} className="size-3" />
                Vượt hạn mức
              </Badge>
            ) : isWarning ? (
              <Badge
                variant="outline"
                className="gap-1 border-amber-200 bg-amber-50 text-amber-700"
              >
                <Icon icon={AlertTriangle} className="size-3" />
                Sắp chạm hạn mức
              </Badge>
            ) : (
              <Badge
                variant="outline"
                className="gap-1 border-emerald-200 bg-emerald-50 text-emerald-700"
              >
                <Icon icon={CheckCircle2} className="size-3" />
                Trong hạn mức
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
          <span className="text-muted-foreground">
            {isExceeded ? 'Vượt quá' : 'Còn lại'}
          </span>
          <CurrencyText
            amount={Math.abs(Number(budget.remainingAmount))}
            className={cn(
              'font-semibold',
              isExceeded ? 'text-rose-600' : 'text-emerald-700',
            )}
          />
        </div>
      </CardContent>
    </Card>
  )
}
