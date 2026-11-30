import type { LucideIcon, LucideProps } from 'lucide-react'
import { cn } from '@/lib/utils'

interface IconProps extends LucideProps {
  icon: LucideIcon
}

export function Icon({ icon: LucideComponent, className, ...props }: IconProps) {
  return <LucideComponent className={cn('size-4 shrink-0', className)} {...props} />
}
