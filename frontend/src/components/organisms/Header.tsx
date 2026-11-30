import { Bell, Sparkles } from 'lucide-react'
import { AppLogo, Button, Icon } from '@/components/atoms'
import { SearchBar } from '@/components/molecules'

interface HeaderProps {
  onSearch?: (query: string) => void
}

export function Header({ onSearch }: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <AppLogo title="Frontend Atomic" />

        <SearchBar
          placeholder="Tìm component, tài liệu..."
          onSearch={onSearch}
          className="hidden max-w-sm sm:flex"
        />

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" aria-label="Thông báo">
            <Icon icon={Bell} />
          </Button>
          <Button size="sm">
            <Icon icon={Sparkles} />
            Bắt đầu
          </Button>
        </div>
      </div>
    </header>
  )
}
