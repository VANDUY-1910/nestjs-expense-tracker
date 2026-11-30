import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'
import type { TransactionType } from '@/types'

const TYPE_CONFIG: Record<
  TransactionType,
  { label: string; className: string }
> = {
  INCOME: {
    label: 'Thu nhập',
    className: 'border-emerald-200 bg-emerald-50 text-emerald-700',
  },
  EXPENSE: {
    label: 'Chi tiêu',
    className: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  TRANSFER: {
    label: 'Chuyển khoản',
    className: 'border-sky-200 bg-sky-50 text-sky-700',
  },
}

interface TransactionTypeBadgeProps {
  type: TransactionType
  className?: string
}

export function TransactionTypeBadge({ type, className }: TransactionTypeBadgeProps) {
  const config = TYPE_CONFIG[type]
  return (
    <Badge variant="outline" className={cn('font-medium', config.className, className)}>
      {config.label}
    </Badge>
  )
}
