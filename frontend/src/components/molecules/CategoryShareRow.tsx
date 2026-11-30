import { formatVnd } from '@/lib/format'
import type { CategorySpendingItem } from '@/types'

interface CategoryShareRowProps {
  item: CategorySpendingItem
}

export function CategoryShareRow({ item }: CategoryShareRowProps) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="size-2.5 shrink-0 rounded-full"
            style={{ backgroundColor: item.color }}
          />
          <span className="truncate font-medium text-foreground">{item.name}</span>
        </div>
        <div className="flex shrink-0 items-center gap-2 tabular-nums">
          <span className="font-medium text-foreground">{formatVnd(item.amount)}</span>
          <span className="w-11 text-right text-muted-foreground">
            {item.percentage.toFixed(1)}%
          </span>
        </div>
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full"
          style={{
            width: `${Math.min(item.percentage, 100)}%`,
            backgroundColor: item.color,
          }}
        />
      </div>
    </div>
  )
}
