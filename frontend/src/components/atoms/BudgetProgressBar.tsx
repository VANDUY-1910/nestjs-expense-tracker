import { cn } from '@/lib/utils'

interface BudgetProgressBarProps {
  percentage: number
  threshold?: number
  className?: string
}

export function BudgetProgressBar({
  percentage,
  threshold = 80,
  className,
}: BudgetProgressBarProps) {
  const clampedWidth = Math.min(Math.max(percentage, 0), 100)
  const isExceeded = percentage > 100
  const isWarning = !isExceeded && percentage >= threshold

  const barColor = isExceeded
    ? 'bg-rose-600'
    : isWarning
      ? 'bg-amber-500'
      : 'bg-primary'

  return (
    <div
      className={cn('h-2.5 w-full overflow-hidden rounded-full bg-muted', className)}
      role="progressbar"
      aria-valuenow={Math.round(percentage)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className={cn('h-full rounded-full transition-all duration-300', barColor)}
        style={{ width: `${clampedWidth}%` }}
      />
    </div>
  )
}
