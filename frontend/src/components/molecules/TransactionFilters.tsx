import { RotateCcw, Search } from 'lucide-react'
import { Button, Icon, Input, Label } from '@/components/atoms'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Category, TransactionType, Wallet } from '@/types'

export interface TransactionFilterState {
  search: string
  walletId: string
  categoryId: string
  type: TransactionType | 'ALL'
  startDate: string
  endDate: string
}

interface TransactionFiltersProps {
  filters: TransactionFilterState
  wallets: Wallet[]
  categories: Category[]
  onChange: (next: TransactionFilterState) => void
  onReset: () => void
}

export function TransactionFilters({
  filters,
  wallets,
  categories,
  onChange,
  onReset,
}: TransactionFiltersProps) {
  const hasActiveFilters =
    filters.search !== '' ||
    filters.walletId !== 'ALL' ||
    filters.categoryId !== 'ALL' ||
    filters.type !== 'ALL' ||
    filters.startDate !== '' ||
    filters.endDate !== ''

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="space-y-1.5 lg:col-span-2">
          <Label htmlFor="tx-search" className="text-xs text-muted-foreground">
            Tìm theo ghi chú
          </Label>
          <div className="relative">
            <Icon
              icon={Search}
              className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground"
            />
            <Input
              id="tx-search"
              value={filters.search}
              onChange={(e) => onChange({ ...filters, search: e.target.value })}
              placeholder="Ví dụ: ăn trưa, tiền điện..."
              className="pl-8"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Ví tiền</Label>
          <Select
            value={filters.walletId}
            onValueChange={(value) => onChange({ ...filters, walletId: value })}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Tất cả ví" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả ví</SelectItem>
              {wallets.map((w) => (
                <SelectItem key={w.id} value={w.id}>
                  {w.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label className="text-xs text-muted-foreground">Danh mục</Label>
          <Select
            value={filters.categoryId}
            onValueChange={(value) => onChange({ ...filters, categoryId: value })}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Tất cả danh mục" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="ALL">Tất cả danh mục</SelectItem>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tx-start-date" className="text-xs text-muted-foreground">
            Từ ngày
          </Label>
          <Input
            id="tx-start-date"
            type="date"
            value={filters.startDate}
            onChange={(e) => onChange({ ...filters, startDate: e.target.value })}
            className="tabular-nums"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tx-end-date" className="text-xs text-muted-foreground">
            Đến ngày
          </Label>
          <Input
            id="tx-end-date"
            type="date"
            value={filters.endDate}
            onChange={(e) => onChange({ ...filters, endDate: e.target.value })}
            className="tabular-nums"
          />
        </div>
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-border pt-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { value: 'ALL', label: 'Tất cả loại' },
              { value: 'INCOME', label: 'Thu nhập' },
              { value: 'EXPENSE', label: 'Chi tiêu' },
              { value: 'TRANSFER', label: 'Chuyển khoản' },
            ] as const
          ).map((item) => (
            <Button
              key={item.value}
              type="button"
              size="xs"
              variant={filters.type === item.value ? 'default' : 'outline'}
              onClick={() => onChange({ ...filters, type: item.value })}
            >
              {item.label}
            </Button>
          ))}
        </div>

        {hasActiveFilters && (
          <Button type="button" variant="ghost" size="xs" onClick={onReset}>
            <Icon icon={RotateCcw} className="size-3" />
            Đặt lại bộ lọc
          </Button>
        )}
      </div>
    </div>
  )
}
