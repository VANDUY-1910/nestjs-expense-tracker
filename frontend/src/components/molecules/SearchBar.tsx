import { useState, type FormEvent } from 'react'
import { Search } from 'lucide-react'
import { Button, Icon, Input } from '@/components/atoms'
import { cn } from '@/lib/utils'

interface SearchBarProps {
  placeholder?: string
  onSearch?: (query: string) => void
  className?: string
}

export function SearchBar({
  placeholder = 'Tìm kiếm...',
  onSearch,
  className,
}: SearchBarProps) {
  const [query, setQuery] = useState('')

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    onSearch?.(query.trim())
  }

  return (
    <form onSubmit={handleSubmit} className={cn('flex w-full items-center gap-2', className)}>
      <div className="relative flex-1">
        <Icon
          icon={Search}
          className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="pl-8"
        />
      </div>
      <Button type="submit" variant="secondary">
        Tìm
      </Button>
    </form>
  )
}
