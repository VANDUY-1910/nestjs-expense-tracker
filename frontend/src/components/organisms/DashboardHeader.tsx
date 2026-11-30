import { Bell, CalendarDays, Menu, Plus } from 'lucide-react'
import { Button, Icon } from '@/components/atoms'
import { SearchBar } from '@/components/molecules'

interface DashboardHeaderProps {
  title: string
  periodLabel: string
  onOpenMobileMenu: () => void
  onSearch?: (query: string) => void
  onAddTransaction?: () => void
}

export function DashboardHeader({
  title,
  periodLabel,
  onOpenMobileMenu,
  onSearch,
  onAddTransaction,
}: DashboardHeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/85">
      <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={onOpenMobileMenu}
            aria-label="Mở menu điều hướng"
            className="lg:hidden"
          >
            <Icon icon={Menu} />
          </Button>
          <div>
            <h1 className="text-base font-semibold tracking-tight text-foreground sm:text-lg">
              {title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3">
          <SearchBar
            placeholder="Tìm giao dịch..."
            onSearch={onSearch}
            className="hidden w-64 md:flex"
          />

          <div className="hidden items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground sm:inline-flex">
            <Icon icon={CalendarDays} className="size-3.5 text-muted-foreground" />
            <span className="tabular-nums">{periodLabel}</span>
          </div>

          <Button variant="ghost" size="icon" aria-label="Thông báo">
            <Icon icon={Bell} />
          </Button>

          <Button size="sm" onClick={onAddTransaction}>
            <Icon icon={Plus} />
            <span>Ghi giao dịch</span>
          </Button>
        </div>
      </div>
    </header>
  )
}
