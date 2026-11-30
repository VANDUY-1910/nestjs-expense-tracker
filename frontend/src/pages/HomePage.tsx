import { useState } from 'react'
import { Atom, Blocks, Component, LayoutTemplate, Palette, Zap } from 'lucide-react'
import { Badge, Button, Icon } from '@/components/atoms'
import { StatCard } from '@/components/molecules'
import { MainLayout } from '@/components/templates'

const ATOMIC_LAYERS = [
  {
    title: 'Atoms',
    tag: 'components/atoms',
    description: 'Các thành phần nhỏ nhất không thể tách nhỏ hơn: Button, Input, Badge, Icon, AppLogo.',
    icon: Atom,
  },
  {
    title: 'Molecules',
    tag: 'components/molecules',
    description: 'Tổ hợp từ nhiều atoms hoạt động cùng nhau như SearchBar, StatCard, FormField.',
    icon: Component,
  },
  {
    title: 'Organisms',
    tag: 'components/organisms',
    description: 'Các khối giao diện hoàn chỉnh, độc lập như Header, Sidebar, Footer, DataTable.',
    icon: Blocks,
  },
  {
    title: 'Templates',
    tag: 'components/templates',
    description: 'Khung bố cục trang (MainLayout, AuthLayout) định nghĩa vị trí các organisms.',
    icon: LayoutTemplate,
  },
  {
    title: 'UI Primitives',
    tag: 'components/ui',
    description: 'Primitives cài đặt qua shadcn/ui CLI, kết hợp Tailwind CSS v4 và Radix UI.',
    icon: Palette,
  },
  {
    title: 'Vite + Lucide',
    tag: 'Stack',
    description: 'Build siêu nhanh với Vite, TypeScript chặt chẽ và bộ icon Lucide React.',
    icon: Zap,
  },
] as const

export function HomePage() {
  const [searchQuery, setSearchQuery] = useState('')

  const filteredLayers = ATOMIC_LAYERS.filter(
    (item) =>
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase()),
  )

  return (
    <MainLayout onSearch={setSearchQuery}>
      <section className="space-y-4 pb-8">
        <Badge variant="outline">Atomic Design Architecture</Badge>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
          React + Vite + Tailwind + shadcn/ui
        </h1>
        <p className="max-w-2xl text-muted-foreground">
          Cấu trúc thư mục chuẩn Atomic Design sẵn sàng mở rộng, tích hợp sẵn shadcn/ui và thư viện
          icon Lucide.
        </p>
        {searchQuery && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Kết quả lọc cho: &ldquo;{searchQuery}&rdquo;</span>
            <Button variant="link" size="xs" onClick={() => setSearchQuery('')}>
              Xóa bộ lọc
            </Button>
          </div>
        )}
      </section>

      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {filteredLayers.map((layer) => (
          <StatCard
            key={layer.title}
            title={layer.title}
            tag={layer.tag}
            description={layer.description}
            icon={layer.icon}
          />
        ))}
      </section>

      {filteredLayers.length === 0 && (
        <div className="flex flex-col items-center justify-center rounded-xl border border-dashed py-12 text-center">
          <Icon icon={Atom} className="mb-2 size-8 text-muted-foreground" />
          <p className="text-sm font-medium">Không tìm thấy layer phù hợp</p>
        </div>
      )}
    </MainLayout>
  )
}
