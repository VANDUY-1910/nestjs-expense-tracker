import { Wallet } from 'lucide-react'
import { Icon } from './Icon'
import { cn } from '@/lib/utils'

interface AppLogoProps {
  title?: string
  subtitle?: string
  className?: string
}

export function AppLogo({
  title = 'Sổ Chi Tiêu',
  subtitle = 'Tài chính cá nhân',
  className,
}: AppLogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2.5', className)}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-xs">
        <Icon icon={Wallet} className="size-4" />
      </span>
      <div className="flex flex-col leading-none">
        <span className="text-sm font-semibold tracking-tight text-foreground">{title}</span>
        {subtitle && (
          <span className="mt-0.5 text-[11px] text-muted-foreground">{subtitle}</span>
        )}
      </div>
    </div>
  )
}
