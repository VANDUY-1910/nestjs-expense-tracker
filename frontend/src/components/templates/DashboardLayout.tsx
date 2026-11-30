import { useState, type ReactNode } from 'react'
import { DashboardHeader, Sidebar, type NavSectionKey } from '@/components/organisms'
import type { User, Wallet } from '@/types'

interface DashboardLayoutProps {
  title: string
  periodLabel: string
  activeSection: NavSectionKey
  onSelectSection: (section: NavSectionKey) => void
  wallets: Wallet[]
  user: User
  onSearch?: (query: string) => void
  onAddTransaction?: () => void
  onLogout?: () => void
  children: ReactNode
}

export function DashboardLayout({
  title,
  periodLabel,
  activeSection,
  onSelectSection,
  wallets,
  user,
  onSearch,
  onAddTransaction,
  onLogout,
  children,
}: DashboardLayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar
        activeSection={activeSection}
        onSelectSection={onSelectSection}
        wallets={wallets}
        user={user}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={onLogout}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader
          title={title}
          periodLabel={periodLabel}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onSearch={onSearch}
          onAddTransaction={onAddTransaction}
        />

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  )
}
