import { Layers } from 'lucide-react'
import { Icon } from './Icon'
import { cn } from '@/lib/utils'

interface AppLogoProps {
  title?: string
  className?: string
}

export function AppLogo({ title = 'AtomicApp', className }: AppLogoProps) {
  return (
    <div className={cn('inline-flex items-center gap-2 font-semibold tracking-tight', className)}>
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Icon icon={Layers} className="size-4" />
      </span>
      <span className="text-base">{title}</span>
    </div>
  )
}
