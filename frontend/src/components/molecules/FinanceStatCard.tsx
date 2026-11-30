import { ArrowDownRight, ArrowUpRight, type LucideIcon } from 'lucide-react'
import { CurrencyText, Icon } from '@/components/atoms'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface FinanceStatCardProps {
  title: string
  amount: number
  icon: LucideIcon
  subtitle: string
  changePercent?: number
  emphasis?: boolean
  tone?: 'neutral' | 'income' | 'expense'
}

export function FinanceStatCard({
  title,
  amount,
  icon,
  subtitle,
  changePercent,
  emphasis = false,
  tone = 'neutral',
}: FinanceStatCardProps) {
  const isPositiveDelta = (changePercent ?? 0) >= 0
  const deltaTone =
    tone === 'expense'
      ? isPositiveDelta
        ? 'text-rose-600 bg-rose-50'
        : 'text-emerald-700 bg-emerald-50'
      : isPositiveDelta
        ? 'text-emerald-700 bg-emerald-50'
        : 'text-rose-600 bg-rose-50'

  const iconBoxTone = emphasis
    ? 'bg-primary text-primary-foreground'
    : tone === 'income'
      ? 'bg-emerald-50 text-emerald-700'
      : tone === 'expense'
        ? 'bg-rose-50 text-rose-600'
        : 'bg-muted text-foreground'

  return (
    <Card
      className={cn(
        'border py-5 shadow-none',
        emphasis ? 'border-primary/30 bg-gradient-to-br from-white via-white to-emerald-50/40' : 'border-border bg-card',
      )}
    >
      <CardContent className="flex flex-col gap-3 px-5">
        <div className="flex items-center justify-between gap-3">
          <span className="text-sm font-medium text-muted-foreground">{title}</span>
          <span className={cn('flex size-9 items-center justify-center rounded-lg', iconBoxTone)}>
            <Icon icon={icon} className="size-4" />
          </span>
        </div>

        <div className="flex items-baseline justify-between gap-2">
          <CurrencyText
            amount={amount}
            className={cn(
              'text-2xl font-semibold sm:text-[26px]',
              tone === 'income' && 'text-emerald-700',
              tone === 'expense' && 'text-rose-600',
            )}
          />
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <span className="text-muted-foreground">{subtitle}</span>
          {changePercent !== undefined && (
            <span
              className={cn(
                'inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 font-medium tabular-nums',
                deltaTone,
              )}
            >
              <Icon icon={isPositiveDelta ? ArrowUpRight : ArrowDownRight} className="size-3" />
              {Math.abs(changePercent)}%
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}
