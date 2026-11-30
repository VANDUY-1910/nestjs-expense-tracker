import type { LucideIcon } from 'lucide-react'
import { Badge, Icon } from '@/components/atoms'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface StatCardProps {
  title: string
  description: string
  tag: string
  icon: LucideIcon
  className?: string
}

export function StatCard({ title, description, tag, icon, className }: StatCardProps) {
  return (
    <Card className={cn('transition-shadow hover:shadow-sm', className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-lg bg-muted text-foreground">
            <Icon icon={icon} className="size-4" />
          </span>
          <div>
            <CardTitle>{title}</CardTitle>
          </div>
        </div>
        <Badge variant="secondary">{tag}</Badge>
      </CardHeader>
      <CardContent>
        <CardDescription>{description}</CardDescription>
      </CardContent>
    </Card>
  )
}
