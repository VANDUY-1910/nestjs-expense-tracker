import { Archive, ArchiveRestore, CreditCard, Landmark, Pencil, PiggyBank, Smartphone, Wallet as WalletIcon } from 'lucide-react'
import { Badge, Button, CurrencyText, Icon } from '@/components/atoms'
import { Card, CardContent } from '@/components/ui/card'
import { cn } from '@/lib/utils'
import type { Wallet, WalletType } from '@/types'

const WALLET_TYPE_META: Record<
  WalletType,
  { label: string; icon: typeof WalletIcon }
> = {
  CASH: { label: 'Tiền mặt', icon: WalletIcon },
  BANK: { label: 'Ngân hàng', icon: Landmark },
  E_WALLET: { label: 'Ví điện tử', icon: Smartphone },
  CREDIT_CARD: { label: 'Thẻ tín dụng', icon: CreditCard },
  SAVINGS: { label: 'Tiết kiệm', icon: PiggyBank },
  OTHER: { label: 'Khác', icon: WalletIcon },
}

interface WalletCardProps {
  wallet: Wallet
  onEdit: (wallet: Wallet) => void
  onToggleArchive: (id: string) => void
}

export function WalletCard({
  wallet,
  onEdit,
  onToggleArchive,
}: WalletCardProps) {
  const meta = WALLET_TYPE_META[wallet.type]
  const accentColor = wallet.color ?? '#0f766e'

  return (
    <Card
      className={cn(
        'border-border py-5 shadow-none transition-opacity',
        wallet.isArchived && 'opacity-65',
      )}
    >
      <CardContent className="space-y-4 px-5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span
              className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-black/5"
              style={{
                backgroundColor: `${accentColor}16`,
                color: accentColor,
              }}
            >
              <Icon icon={meta.icon} className="size-4.5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-sm font-semibold text-foreground">
                  {wallet.name}
                </h3>
                {wallet.isArchived && (
                  <Badge variant="secondary" className="text-[11px]">
                    Đã lưu trữ
                  </Badge>
                )}
              </div>
              <p className="text-xs text-muted-foreground">
                {meta.label} · {wallet.currency}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1">
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onEdit(wallet)}
              aria-label={`Chỉnh sửa ${wallet.name}`}
            >
              <Icon icon={Pencil} className="size-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => onToggleArchive(wallet.id)}
              aria-label={wallet.isArchived ? `Khôi phục ${wallet.name}` : `Lưu trữ ${wallet.name}`}
            >
              <Icon
                icon={wallet.isArchived ? ArchiveRestore : Archive}
                className="size-3.5"
              />
            </Button>
          </div>
        </div>

        <div className="rounded-lg bg-muted/60 px-3.5 py-3">
          <span className="block text-xs text-muted-foreground">Số dư hiện tại</span>
          <CurrencyText
            amount={wallet.balance}
            className="mt-1 block text-xl font-semibold text-foreground"
          />
          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>Số dư ban đầu</span>
            <CurrencyText
              amount={wallet.initialBalance}
              className="font-normal text-muted-foreground"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
