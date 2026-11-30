import { useState, type FormEvent } from 'react'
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
import type { WalletFormValues } from '@/hooks'
import { toNumericAmount } from '@/lib/format'
import { extractApiErrorMessage } from '@/services'
import type { Wallet, WalletType } from '@/types'

interface WalletModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialWallet?: Wallet | null
  onSubmit: (values: WalletFormValues, editingId?: string) => Promise<void>
}

const WALLET_COLORS = ['#0f766e', '#0284c7', '#db2777', '#d97706', '#7c3aed']

interface WalletFormProps {
  initialWallet?: Wallet | null
  onCancel: () => void
  onSubmit: (values: WalletFormValues, editingId?: string) => Promise<void>
}

function WalletForm({ initialWallet, onCancel, onSubmit }: WalletFormProps) {
  const [name, setName] = useState(initialWallet?.name ?? '')
  const [type, setType] = useState<WalletType>(initialWallet?.type ?? 'CASH')
  const [initialBalance, setInitialBalance] = useState(
    initialWallet ? String(toNumericAmount(initialWallet.initialBalance)) : '0',
  )
  const [color, setColor] = useState(initialWallet?.color ?? '#0f766e')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    if (!name.trim()) return

    setSubmitting(true)
    try {
      await onSubmit(
        {
          name: name.trim(),
          type,
          currency: 'VND',
          initialBalance: Math.max(0, Number(initialBalance) || 0),
          color,
          icon:
            type === 'BANK'
              ? 'landmark'
              : type === 'E_WALLET'
                ? 'smartphone'
                : 'wallet',
        },
        initialWallet?.id,
      )
      onCancel()
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể lưu thông tin ví.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="wallet-name">Tên ví</Label>
        <Input
          id="wallet-name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Ví dụ: Vietcombank, Ví dự phòng..."
          disabled={submitting}
          required
        />
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label>Loại ví</Label>
          <Select
            value={type}
            onValueChange={(v) => setType(v as WalletType)}
            disabled={submitting}
          >
            <SelectTrigger className="w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="CASH">Tiền mặt</SelectItem>
              <SelectItem value="BANK">Ngân hàng</SelectItem>
              <SelectItem value="E_WALLET">Ví điện tử</SelectItem>
              <SelectItem value="CREDIT_CARD">Thẻ tín dụng</SelectItem>
              <SelectItem value="SAVINGS">Tiết kiệm</SelectItem>
              <SelectItem value="OTHER">Khác</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="wallet-balance">Số dư ban đầu (VND)</Label>
          <Input
            id="wallet-balance"
            type="number"
            min="0"
            step="10000"
            disabled={Boolean(initialWallet) || submitting}
            value={initialBalance}
            onChange={(e) => setInitialBalance(e.target.value)}
            className="tabular-nums"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Màu nhận diện</Label>
        <div className="flex items-center gap-2">
          {WALLET_COLORS.map((hex) => (
            <button
              key={hex}
              type="button"
              disabled={submitting}
              onClick={() => setColor(hex)}
              aria-label={`Chọn màu ${hex}`}
              className="size-7 rounded-full border-2 transition-transform"
              style={{
                backgroundColor: hex,
                borderColor: color === hex ? '#0f172a' : 'transparent',
                transform: color === hex ? 'scale(1.1)' : 'scale(1)',
              }}
            />
          ))}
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
          {initialWallet ? 'Lưu thay đổi' : 'Tạo ví'}
        </Button>
      </DialogFooter>
    </form>
  )
}

export function WalletModal({
  open,
  onOpenChange,
  initialWallet,
  onSubmit,
}: WalletModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>
            {initialWallet ? 'Chỉnh sửa ví tiền' : 'Thêm ví tiền mới'}
          </DialogTitle>
          <DialogDescription>
            Quản lý nguồn tiền mặt, tài khoản ngân hàng hoặc ví điện tử.
          </DialogDescription>
        </DialogHeader>

        {open && (
          <WalletForm
            key={initialWallet?.id ?? 'new-wallet'}
            initialWallet={initialWallet}
            onCancel={() => onOpenChange(false)}
            onSubmit={onSubmit}
          />
        )}
      </DialogContent>
    </Dialog>
  )
}
