import { formatVnd } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { DecimalAmount, TransactionType } from '@/types'

interface CurrencyTextProps {
  amount: DecimalAmount
  transactionType?: TransactionType
  showSign?: boolean
  className?: string
}

export function CurrencyText({
  amount,
  transactionType,
  showSign = false,
  className,
}: CurrencyTextProps) {
  const formatted = formatVnd(amount)

  const prefix =
    showSign && transactionType === 'INCOME'
      ? '+'
      : showSign && transactionType === 'EXPENSE'
        ? '-'
        : ''

  const toneClass =
    transactionType === 'INCOME'
      ? 'text-emerald-700'
      : transactionType === 'EXPENSE'
        ? 'text-rose-600'
        : transactionType === 'TRANSFER'
          ? 'text-sky-700'
          : 'text-foreground'

  return (
    <span className={cn('font-medium tabular-nums tracking-tight', toneClass, className)}>
      {prefix}
      {formatted}
    </span>
  )
}
