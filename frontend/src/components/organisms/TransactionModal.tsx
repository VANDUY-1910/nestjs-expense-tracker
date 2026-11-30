import { useMemo, useState, type FormEvent } from 'react'
import { Loader2 } from 'lucide-react'
import { Button, Icon, Input, Label } from '@/components/atoms'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { TransactionFormValues } from '@/hooks'
import { formatVnd, toNumericAmount } from '@/lib/format'
import { cn } from '@/lib/utils'
import { extractApiErrorMessage } from '@/services'
import type { Category, Transaction, TransactionType, Wallet } from '@/types'

interface TransactionModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  wallets: Wallet[]
  categories: Category[]
  initialTransaction?: Transaction | null
  onSubmit: (values: TransactionFormValues, editingId?: string) => Promise<void>
}

function toDateInputValue(iso?: string): string {
  const date = iso ? new Date(iso) : new Date()
  const year = date.getFullYear()
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

interface TransactionFormProps {
  wallets: Wallet[]
  categories: Category[]
  initialTransaction?: Transaction | null
  onCancel: () => void
  onSubmit: (values: TransactionFormValues, editingId?: string) => Promise<void>
}

function TransactionForm({
  wallets,
  categories,
  initialTransaction,
  onCancel,
  onSubmit,
}: TransactionFormProps) {
  const [type, setType] = useState<TransactionType>(
    initialTransaction?.type ?? 'EXPENSE',
  )
  const [walletId, setWalletId] = useState(
    initialTransaction?.walletId ?? wallets[0]?.id ?? '',
  )
  const [destinationWalletId, setDestinationWalletId] = useState(
    initialTransaction?.destinationWalletId ?? wallets[1]?.id ?? '',
  )
  const [categoryId, setCategoryId] = useState(
    initialTransaction?.categoryId ??
      categories.find((c) => c.type === 'EXPENSE')?.id ??
      '',
  )
  const [amountText, setAmountText] = useState(
    initialTransaction ? String(toNumericAmount(initialTransaction.amount)) : '',
  )
  const [dateText, setDateText] = useState(
    toDateInputValue(initialTransaction?.transactionDate),
  )
  const [note, setNote] = useState(initialTransaction?.note ?? '')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const filteredCategories = useMemo(() => {
    if (type === 'TRANSFER') return []
    return categories.filter((cat) => cat.type === type)
  }, [categories, type])

  const handleTypeChange = (nextType: TransactionType) => {
    setType(nextType)
    setError(null)
    if (nextType !== 'TRANSFER') {
      const firstMatch = categories.find((c) => c.type === nextType)?.id ?? ''
      setCategoryId(firstMatch)
    } else if (!destinationWalletId || destinationWalletId === walletId) {
      const altWallet = wallets.find((w) => w.id !== walletId)?.id ?? ''
      setDestinationWalletId(altWallet)
    }
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)

    const parsedAmount = Number(amountText)
    if (!Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setError('Vui lòng nhập số tiền hợp lệ lớn hơn 0.')
      return
    }

    if (!walletId) {
      setError('Vui lòng tạo và chọn ví nguồn trước khi ghi giao dịch.')
      return
    }

    if (type === 'TRANSFER') {
      if (!destinationWalletId) {
        setError('Vui lòng chọn ví đích cho giao dịch chuyển khoản.')
        return
      }
      if (destinationWalletId === walletId) {
        setError('Ví nguồn và ví đích không được trùng nhau.')
        return
      }
    }

    setSubmitting(true)
    try {
      await onSubmit(
        {
          type,
          walletId,
          destinationWalletId: type === 'TRANSFER' ? destinationWalletId : null,
          categoryId: type === 'TRANSFER' ? null : categoryId || null,
          amount: parsedAmount,
          note: note.trim(),
          transactionDate: new Date(`${dateText}T12:00:00.000Z`).toISOString(),
        },
        initialTransaction?.id,
      )
      onCancel()
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể lưu giao dịch.'))
    } finally {
      setSubmitting(false)
    }
  }

  const numericPreview = Number(amountText)

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div className="grid grid-cols-3 gap-1.5 rounded-lg bg-muted p-1">
        {(
          [
            { value: 'EXPENSE', label: 'Chi tiêu', activeClass: 'text-rose-600' },
            { value: 'INCOME', label: 'Thu nhập', activeClass: 'text-emerald-700' },
            { value: 'TRANSFER', label: 'Chuyển ví', activeClass: 'text-sky-700' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.value}
            type="button"
            disabled={submitting}
            onClick={() => handleTypeChange(tab.value)}
            className={cn(
              'rounded-md py-1.5 text-xs font-semibold transition-colors',
              type === tab.value
                ? `bg-card shadow-xs ${tab.activeClass}`
                : 'text-muted-foreground hover:text-foreground',
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <Label htmlFor="tx-amount">Số tiền (VND)</Label>
          {Number.isFinite(numericPreview) && numericPreview > 0 && (
            <span className="text-xs font-medium text-muted-foreground tabular-nums">
              {formatVnd(numericPreview)}
            </span>
          )}
        </div>
        <Input
          id="tx-amount"
          type="number"
          min="1"
          step="any"
          value={amountText}
          onChange={(e) => setAmountText(e.target.value)}
          placeholder="Ví dụ: 150000"
          className="tabular-nums"
          disabled={submitting}
          required
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>{type === 'TRANSFER' ? 'Ví nguồn' : 'Ví tiền'}</Label>
          <Select value={walletId} onValueChange={setWalletId} disabled={submitting}>
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Chọn ví" />
            </SelectTrigger>
            <SelectContent>
              {wallets.map((w) => (
                <SelectItem key={w.id} value={w.id}>
                  {w.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {type === 'TRANSFER' ? (
          <div className="space-y-1.5">
            <Label>Ví đích</Label>
            <Select
              value={destinationWalletId}
              onValueChange={setDestinationWalletId}
              disabled={submitting}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Chọn ví nhận" />
              </SelectTrigger>
              <SelectContent>
                {wallets
                  .filter((w) => w.id !== walletId)
                  .map((w) => (
                    <SelectItem key={w.id} value={w.id}>
                      {w.name}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </div>
        ) : (
          <div className="space-y-1.5">
            <Label>Danh mục</Label>
            <Select value={categoryId} onValueChange={setCategoryId} disabled={submitting}>
              <SelectTrigger className="w-full">
                <SelectValue placeholder="Chọn danh mục" />
              </SelectTrigger>
              <SelectContent>
                {filteredCategories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="tx-date">Ngày giao dịch</Label>
          <Input
            id="tx-date"
            type="date"
            value={dateText}
            onChange={(e) => setDateText(e.target.value)}
            className="tabular-nums"
            disabled={submitting}
            required
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tx-note">Ghi chú</Label>
          <Input
            id="tx-note"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Mô tả ngắn..."
            maxLength={200}
            disabled={submitting}
          />
        </div>
      </div>

      {error && (
        <p className="rounded-md bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
          {error}
        </p>
      )}

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onCancel} disabled={submitting}>
          Hủy
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting && <Icon icon={Loader2} className="animate-spin" />}
          {initialTransaction ? 'Lưu thay đổi' : 'Thêm giao dịch'}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function TransactionModal({
  open,
  onOpenChange,
  wallets,
  categories,
  initialTransaction,
  onSubmit,
}: TransactionModalProps) {
  const activeWallets = useMemo(
    () => wallets.filter((w) => !w.isArchived),
    [wallets],
  )

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {initialTransaction ? 'Chỉnh sửa giao dịch' : 'Ghi nhận giao dịch mới'}
          </DialogTitle>
          <DialogDescription>
            Số dư ví sẽ được tự động cập nhật đồng bộ trên PostgreSQL sau khi lưu.
          </DialogDescription>
        </DialogHeader>

        {open && (
          <TransactionForm
            key={initialTransaction?.id ?? 'new-tx'}
            wallets={activeWallets}
            categories={categories}
            initialTransaction={initialTransaction}
            onCancel={() => onOpenChange(false)}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
