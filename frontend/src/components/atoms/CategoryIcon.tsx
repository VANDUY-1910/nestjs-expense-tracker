import {
  ArrowLeftRight,
  Award,
  Banknote,
  Briefcase,
  Car,
  CircleEllipsis,
  Gamepad2,
  Gift,
  GraduationCap,
  HandCoins,
  HeartPulse,
  Home,
  Plane,
  PlusCircle,
  ShoppingBag,
  TrendingUp,
  Utensils,
  type LucideIcon,
} from 'lucide-react'
import { Icon } from './Icon'
import { cn } from '@/lib/utils'

const ICON_MAP: Record<string, LucideIcon> = {
  utensils: Utensils,
  car: Car,
  home: Home,
  'shopping-bag': ShoppingBag,
  'gamepad-2': Gamepad2,
  'heart-pulse': HeartPulse,
  'graduation-cap': GraduationCap,
  plane: Plane,
  gift: Gift,
  'circle-ellipsis': CircleEllipsis,
  banknote: Banknote,
  award: Award,
  briefcase: Briefcase,
  'trending-up': TrendingUp,
  'hand-coins': HandCoins,
  'plus-circle': PlusCircle,
  transfer: ArrowLeftRight,
}

interface CategoryIconProps {
  iconName?: string | null
  color?: string | null
  className?: string
}

export function CategoryIcon({ iconName, color, className }: CategoryIconProps) {
  const ResolvedIcon = (iconName && ICON_MAP[iconName]) || CircleEllipsis
  const accentColor = color || '#64748b'

  return (
    <span
      className={cn(
        'flex size-9 shrink-0 items-center justify-center rounded-lg border border-black/5',
        className,
      )}
      style={{
        backgroundColor: `${accentColor}14`,
        color: accentColor,
      }}
    >
      <Icon icon={ResolvedIcon} className="size-4" />
    </span>
  )
}
