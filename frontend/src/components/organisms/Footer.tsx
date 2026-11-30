import { Separator } from '@/components/atoms'

export function Footer() {
  return (
    <footer className="mt-auto">
      <Separator />
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-muted-foreground sm:flex-row sm:px-6">
        <p>React + Vite + Tailwind CSS + shadcn/ui + Lucide Icons</p>
        <p>Atomic Design Pattern</p>
      </div>
    </footer>
  )
}
