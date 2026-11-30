import type { ReactNode } from 'react'
import { Footer, Header } from '@/components/organisms'

interface MainLayoutProps {
  children: ReactNode
  onSearch?: (query: string) => void
}

export function MainLayout({ children, onSearch }: MainLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Header onSearch={onSearch} />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">{children}</main>
      <Footer />
    </div>
  )
}
