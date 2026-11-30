import { CategoryIcon, CurrencyText } from '@/components/atoms'
import { formatShortDate } from '@/lib/format'
import type { Transaction } from '@/types'

interface TransactionRowProps {
  transaction: Transaction
}

export function TransactionRow({ transaction }: TransactionRowProps) {
  const isTransfer = transaction.type === 'TRANSFER'
  const categoryName = isTransfer
    ? 'Chuyển giữa các ví'
    : (transaction.category?.name ?? 'Không phân loại')

  const walletLabel = isTransfer
    ? `${transaction.wallet?.name ?? 'Ví nguồn'} → ${transaction.destinationWallet?.name ?? 'Ví đích'}`
    : (transaction.wallet?.name ?? 'Ví')

  return (
    <div className="flex items-center justify-between gap-3 py-3 first:pt-1 last:pb-1">
      <div className="flex min-w-0 items-center gap-3">
        <CategoryIcon
          iconName={isTransfer ? 'transfer' : transaction.category?.icon}
          color={isTransfer ? '#0284c7' : transaction.category?.color}
        />
        <div className="min-w-0">
          <p className="truncate text-sm font-medium text-foreground">
            {transaction.note || categoryName}
          </p>
          <p className="mt-0.5 truncate text-xs text-muted-foreground">
            {categoryName} · {walletLabel}
          </p>
        </div>
      </div>

      <div className="shrink-0 text-right">
        <CurrencyText
          amount={transaction.amount}
          transactionType={transaction.type}
          showSign
          className="block text-sm font-semibold"
        />
        <span className="mt-0.5 block text-xs text-muted-foreground tabular-nums">
          {formatShortDate(transaction.transactionDate)}
        </span>
      </div>
    </div>
  )
}
