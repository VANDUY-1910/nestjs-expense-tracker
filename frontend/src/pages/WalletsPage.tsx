import { useMemo, useState } from 'react'
import { Plus, Wallet as WalletIcon } from 'lucide-react'
import { Button, CurrencyText, Icon } from '@/components/atoms'
import { WalletCard } from '@/components/molecules'
import { WalletModal } from '@/components/organisms'
import type { WalletFormValues } from '@/hooks'
import { toNumericAmount } from '@/lib/format'
import { extractApiErrorMessage } from '@/services'
import type { Wallet } from '@/types'

interface WalletsPageProps {
  wallets: Wallet[]
  onSaveWallet: (values: WalletFormValues, editingId?: string) => Promise<void>
  onToggleArchive: (id: string) => Promise<void>
}

export function WalletsPage({
  wallets,
  onSaveWallet,
  onToggleArchive,
}: WalletsPageProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [editingWallet, setEditingWallet] = useState<Wallet | null>(null)
  const [error, setError] = useState<string | null>(null)

  const activeWallets = useMemo(
    () => wallets.filter((w) => !w.isArchived),
    [wallets],
  )
  const archivedWallets = useMemo(
    () => wallets.filter((w) => w.isArchived),
    [wallets],
  )

  const totalBalance = useMemo(
    () =>
      activeWallets.reduce(
        (sum, wallet) => sum + toNumericAmount(wallet.balance),
        0,
      ),
    [activeWallets],
  )

  const handleOpenCreate = () => {
    setEditingWallet(null)
    setModalOpen(true)
  }

  const handleOpenEdit = (wallet: Wallet) => {
    setEditingWallet(wallet)
    setModalOpen(true)
  }

  const handleToggleArchive = async (id: string) => {
    setError(null)
    try {
      await onToggleArchive(id)
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể cập nhật trạng thái ví.'))
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 rounded-xl border border-primary/25 bg-gradient-to-r from-white via-white to-emerald-50/50 p-5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3.5">
          <span className="flex size-11 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <Icon icon={WalletIcon} className="size-5" />
          </span>
          <div>
            <p className="text-xs font-medium text-muted-foreground">
              Tổng số dư trên {activeWallets.length} ví hoạt động
            </p>
            <CurrencyText
              amount={totalBalance}
              className="mt-0.5 block text-2xl font-semibold text-foreground"
            />
          </div>
        </div>

        <Button onClick={handleOpenCreate}>
          <Icon icon={Plus} />
          Thêm ví mới
        </Button>
      </div>

      {error && (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700">
          {error}
        </p>
      )}

      <section className="space-y-3">
        <h2 className="text-sm font-semibold text-foreground">Ví đang sử dụng</h2>
        {activeWallets.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-12 text-center">
            <Icon icon={WalletIcon} className="mb-2 size-7 text-muted-foreground" />
            <p className="text-sm font-semibold text-foreground">Chưa có ví nào</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Tạo ví tiền mặt hoặc tài khoản ngân hàng để bắt đầu ghi giao dịch.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {activeWallets.map((wallet) => (
              <WalletCard
                key={wallet.id}
                wallet={wallet}
                onEdit={handleOpenEdit}
                onToggleArchive={(id) => void handleToggleArchive(id)}
              />
            ))}
          </div>
        )}
      </section>

      {archivedWallets.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-muted-foreground">
            Ví đã lưu trữ ({archivedWallets.length})
          </h2>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {archivedWallets.map((wallet) => (
              <WalletCard
                key={wallet.id}
                wallet={wallet}
                onEdit={handleOpenEdit}
                onToggleArchive={(id) => void handleToggleArchive(id)}
              />
            ))}
          </div>
        </section>
      )}

      <WalletModal
        open={modalOpen}
        onOpenChange={setModalOpen}
        initialWallet={editingWallet}
        onSubmit={onSaveWallet}
      />
    </div>
  )
}
