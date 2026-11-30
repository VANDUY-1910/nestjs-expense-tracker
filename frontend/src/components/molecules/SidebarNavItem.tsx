import type { LucideIcon } from 'lucide-react'
import { Badge, Icon } from '@/components/atoms'
import { cn } from '@/lib/utils'

interface SidebarNavItemProps {
  label: string
  icon: LucideIcon
  active?: boolean
  badge?: string | number
  onClick?: () => void
}

export function SidebarNavItem({
  label,
  icon,
  active = false,
  badge,
  onClick,
}: SidebarNavItemProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors',
        active
          ? 'bg-accent text-accent-foreground'
          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
      )}
    >
      <span className="flex items-center gap-2.5">
        <Icon icon={icon} className="size-4" />
        <span>{label}</span>
      </span>
      {badge !== undefined && (
        <Badge variant="secondary" className="h-5 px-1.5 text-[11px] tabular-nums">
          {badge}
        </Badge>
      )}
    </button>
  )
}
