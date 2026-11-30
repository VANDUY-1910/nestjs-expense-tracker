import { ArrowLeftRight, Pencil, Trash2 } from 'lucide-react'
import {
  Button,
  CategoryIcon,
  CurrencyText,
  Icon,
  TransactionTypeBadge,
} from '@/components/atoms'
import { formatShortDate } from '@/lib/format'
import type { Transaction } from '@/types'

interface TransactionsTableProps {
  transactions: Transaction[]
  onEdit: (transaction: Transaction) => void
  onDelete: (id: string) => void
}

export function TransactionsTable({
  transactions,
  onEdit,
  onDelete,
}: TransactionsTableProps) {
  if (transactions.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-14 text-center">
        <Icon icon={ArrowLeftRight} className="mb-2 size-7 text-muted-foreground" />
        <p className="text-sm font-semibold text-foreground">
          Không tìm thấy giao dịch nào
        </p>
        <p className="mt-1 text-xs text-muted-foreground">
          Thử điều chỉnh bộ lọc hoặc thêm giao dịch mới.
        </p>
      </div>
    )
  }

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-xs font-medium text-muted-foreground">
              <th className="px-4 py-3">Ngày</th>
              <th className="px-4 py-3">Giao dịch / Ghi chú</th>
              <th className="px-4 py-3">Loại</th>
              <th className="px-4 py-3">Ví</th>
              <th className="px-4 py-3 text-right">Số tiền</th>
              <th className="px-4 py-3 text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {transactions.map((tx) => {
              const isTransfer = tx.type === 'TRANSFER'
              const categoryLabel = isTransfer
                ? 'Chuyển giữa các ví'
                : (tx.category?.name ?? 'Không phân loại')

              const walletText = isTransfer
                ? `${tx.wallet?.name ?? 'Ví nguồn'} → ${tx.destinationWallet?.name ?? 'Ví đích'}`
                : (tx.wallet?.name ?? 'Ví')

              return (
                <tr key={tx.id} className="transition-colors hover:bg-muted/30">
                  <td className="whitespace-nowrap px-4 py-3 text-xs text-muted-foreground tabular-nums">
                    {formatShortDate(tx.transactionDate)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <CategoryIcon
                        iconName={isTransfer ? 'transfer' : tx.category?.icon}
                        color={isTransfer ? '#0284c7' : tx.category?.color}
                        className="size-8"
                      />
                      <div className="min-w-0">
                        <p className="truncate font-medium text-foreground">
                          {tx.note || categoryLabel}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {categoryLabel}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <TransactionTypeBadge type={tx.type} />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-xs font-medium text-foreground">
                    {walletText}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <CurrencyText
                      amount={tx.amount}
                      transactionType={tx.type}
                      showSign
                      className="text-sm font-semibold"
                    />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onEdit(tx)}
                        aria-label="Sửa giao dịch"
                      >
                        <Icon icon={Pencil} className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => onDelete(tx.id)}
                        aria-label="Xóa giao dịch"
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Icon icon={Trash2} className="size-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
