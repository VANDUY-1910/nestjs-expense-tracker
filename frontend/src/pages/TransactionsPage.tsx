import { useEffect, useMemo, useState } from 'react'
import { Loader2, Plus } from 'lucide-react'
import { Button, CurrencyText, Icon } from '@/components/atoms'
import { TransactionFilters, type TransactionFilterState } from '@/components/molecules'
import { TransactionsTable } from '@/components/organisms'
import { useDebounce } from '@/hooks'
import { toNumericAmount } from '@/lib/format'
import { extractApiErrorMessage, transactionsService } from '@/services'
import type { Category, Transaction, Wallet } from '@/types'

interface TransactionsPageProps {
  transactionsVersion: number
  wallets: Wallet[]
  categories: Category[]
  initialSearch?: string
  onOpenCreate: () => void
  onOpenEdit: (transaction: Transaction) => void
  onDelete: (id: string) => Promise<void>
}

const DEFAULT_FILTERS: TransactionFilterState = {
  search: '',
  walletId: 'ALL',
  categoryId: 'ALL',
  type: 'ALL',
  startDate: '',
  endDate: '',
}

export function TransactionsPage({
  transactionsVersion,
  wallets,
  categories,
  initialSearch = '',
  onOpenCreate,
  onOpenEdit,
  onDelete,
}: TransactionsPageProps) {
  const [filters, setFilters] = useState<TransactionFilterState>({
    ...DEFAULT_FILTERS,
    search: initialSearch,
  })
  const debouncedSearch = useDebounce(filters.search, 300)

  const [items, setItems] = useState<Transaction[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let cancelled = false

    const fetchTransactions = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await transactionsService.getAll({
          page: 1,
          limit: 100,
          ...(filters.walletId !== 'ALL' ? { walletId: filters.walletId } : {}),
          ...(filters.categoryId !== 'ALL'
            ? { categoryId: filters.categoryId }
            : {}),
          ...(filters.type !== 'ALL' ? { type: filters.type } : {}),
          ...(filters.startDate
            ? { startDate: new Date(`${filters.startDate}T00:00:00.000Z`).toISOString() }
            : {}),
          ...(filters.endDate
            ? { endDate: new Date(`${filters.endDate}T23:59:59.999Z`).toISOString() }
            : {}),
          ...(debouncedSearch.trim() ? { search: debouncedSearch.trim() } : {}),
        })
        if (!cancelled) {
          setItems(res.items)
        }
      } catch (err) {
        if (!cancelled) {
          setError(extractApiErrorMessage(err, 'Không thể tải danh sách giao dịch.'))
        }
      } finally {
        if (!cancelled) {
          setLoading(false)
        }
      }
    }

    void fetchTransactions()

    return () => {
      cancelled = true
    }
  }, [
    transactionsVersion,
    filters.walletId,
    filters.categoryId,
    filters.type,
    filters.startDate,
    filters.endDate,
    debouncedSearch,
  ])

  const totals = useMemo(() => {
    let income = 0
    let expense = 0

    for (const tx of items) {
      const val = toNumericAmount(tx.amount)
      if (tx.type === 'INCOME') income += val
      if (tx.type === 'EXPENSE') expense += val
    }

    return { income, expense }
  }, [items])

  const handleDelete = async (id: string) => {
    setError(null)
    try {
      await onDelete(id)
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể xóa giao dịch.'))
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm text-muted-foreground">
            Hiển thị{' '}
            <span className="font-semibold text-foreground tabular-nums">
              {items.length}
            </span>{' '}
            giao dịch phù hợp
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-3 rounded-lg border border-border bg-card px-3 py-1.5 text-xs">
            <span className="text-muted-foreground">
              Thu:{' '}
              <CurrencyText
                amount={totals.income}
                transactionType="INCOME"
                showSign
                className="font-semibold"
              />
            </span>
            <span className="text-border">|</span>
            <span className="text-muted-foreground">
              Chi:{' '}
              <CurrencyText
                amount={totals.expense}
                transactionType="EXPENSE"
                showSign
                className="font-semibold"
              />
            </span>
          </div>

          <Button size="sm" onClick={onOpenCreate}>
            <Icon icon={Plus} />
            Thêm giao dịch
          </Button>
        </div>
      </div>

      <TransactionFilters
        filters={filters}
        wallets={wallets}
        categories={categories}
        onChange={setFilters}
        onReset={() => setFilters(DEFAULT_FILTERS)}
      />

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      {loading ? (
        <div className="flex items-center justify-center rounded-xl border border-border bg-card py-14 text-sm text-muted-foreground">
          <Icon icon={Loader2} className="mr-2 animate-spin" />
          Đang tải giao dịch từ máy chủ...
        </div>
      ) : (
        <TransactionsTable
          transactions={items}
          onEdit={onOpenEdit}
          onDelete={(id) => void handleDelete(id)}
        />
      )}
    </div>
  )
}
