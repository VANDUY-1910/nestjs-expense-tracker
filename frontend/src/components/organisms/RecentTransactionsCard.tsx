import { ArrowLeftRight } from 'lucide-react'
import { Button, Icon } from '@/components/atoms'
import { TransactionRow } from '@/components/molecules'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import type { Transaction } from '@/types'

interface RecentTransactionsCardProps {
  transactions: Transaction[]
  onViewAll?: () => void
}

export function RecentTransactionsCard({
  transactions,
  onViewAll,
}: RecentTransactionsCardProps) {
  return (
    <Card className="border-border shadow-none">
      <CardHeader className="flex flex-row items-center justify-between gap-3">
        <div>
          <CardTitle className="text-base font-semibold">5 giao dịch gần nhất</CardTitle>
          <CardDescription>Theo dõi dòng tiền mới phát sinh trên các ví</CardDescription>
        </div>
        {onViewAll && (
          <Button variant="outline" size="sm" onClick={onViewAll}>
            Xem tất cả
          </Button>
        )}
      </CardHeader>

      <CardContent>
        {transactions.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-10 text-center">
            <Icon icon={ArrowLeftRight} className="mb-2 size-6 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">Không có giao dịch phù hợp</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Thử thay đổi từ khóa tìm kiếm hoặc ghi nhận giao dịch mới.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-border">
            {transactions.slice(0, 5).map((transaction) => (
              <TransactionRow key={transaction.id} transaction={transaction} />
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
