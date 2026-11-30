import {
  ArrowLeftRight,
  LayoutDashboard,
  LogOut,
  PiggyBank,
  Tags,
  Wallet as WalletIcon,
  X,
} from 'lucide-react'
import { AppLogo, Button, CurrencyText, Icon, Separator } from '@/components/atoms'
import { SidebarNavItem } from '@/components/molecules'
import { cn } from '@/lib/utils'
import type { User, Wallet } from '@/types'

export type NavSectionKey =
  | 'dashboard'
  | 'wallets'
  | 'transactions'
  | 'categories'
  | 'budgets'

interface SidebarProps {
  activeSection: NavSectionKey
  onSelectSection: (section: NavSectionKey) => void
  wallets: Wallet[]
  user: User
  mobileOpen?: boolean
  onCloseMobile?: () => void
  onLogout?: () => void
}

const NAV_ITEMS: Array<{
  key: NavSectionKey
  label: string
  icon: typeof LayoutDashboard
}> = [
  { key: 'dashboard', label: 'Tổng quan', icon: LayoutDashboard },
  { key: 'transactions', label: 'Giao dịch', icon: ArrowLeftRight },
  { key: 'wallets', label: 'Ví tiền', icon: WalletIcon },
  { key: 'categories', label: 'Danh mục', icon: Tags },
  { key: 'budgets', label: 'Ngân sách', icon: PiggyBank },
]

export function Sidebar({
  activeSection,
  onSelectSection,
  wallets,
  user,
  mobileOpen = false,
  onCloseMobile,
  onLogout,
}: SidebarProps) {
  const activeWallets = wallets.filter((w) => !w.isArchived)
  const initials = (user.fullName ?? user.email)
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')

  const sidebarBody = (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center justify-between border-b border-sidebar-border px-4">
        <AppLogo />
        {onCloseMobile && (
          <Button
            variant="ghost"
            size="icon"
            onClick={onCloseMobile}
            aria-label="Đóng menu"
            className="lg:hidden"
          >
            <Icon icon={X} />
          </Button>
        )}
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4" aria-label="Điều hướng chính">
        {NAV_ITEMS.map((item) => (
          <SidebarNavItem
            key={item.key}
            label={item.label}
            icon={item.icon}
            active={activeSection === item.key}
            badge={item.key === 'wallets' ? activeWallets.length : undefined}
            onClick={() => {
              onSelectSection(item.key)
              onCloseMobile?.()
            }}
          />
        ))}

        <div className="pt-5">
          <Separator className="mb-4" />
          <p className="px-3 pb-2 text-xs font-medium text-muted-foreground">
            Ví đang hoạt động
          </p>
          <div className="space-y-1.5 px-1">
            {activeWallets.map((wallet) => (
              <div
                key={wallet.id}
                className="flex items-center justify-between rounded-lg px-2 py-1.5 text-xs hover:bg-muted/70"
              >
                <span className="flex min-w-0 items-center gap-2">
                  <span
                    className="size-2 shrink-0 rounded-full"
                    style={{ backgroundColor: wallet.color ?? '#0f766e' }}
                  />
                  <span className="truncate text-foreground">{wallet.name}</span>
                </span>
                <CurrencyText
                  amount={wallet.balance}
                  className="shrink-0 text-xs font-medium text-muted-foreground"
                />
              </div>
            ))}
          </div>
        </div>
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-2.5 rounded-lg px-2 py-1.5">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-semibold text-primary">
            {initials || 'U'}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-foreground">
              {user.fullName ?? 'Người dùng'}
            </p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
          {onLogout && (
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={onLogout}
              title="Đăng xuất"
              aria-label="Đăng xuất"
              className="shrink-0 text-muted-foreground hover:text-foreground"
            >
              <Icon icon={LogOut} className="size-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-sidebar-border lg:block">
        <div className="sticky top-0 h-screen">{sidebarBody}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Đóng thanh điều hướng"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
          />
          <aside className={cn('relative z-10 h-full w-68 border-r border-sidebar-border bg-sidebar shadow-xl')}>
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  )
}
