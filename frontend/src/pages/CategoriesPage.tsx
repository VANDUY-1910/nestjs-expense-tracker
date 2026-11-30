import { useState, type FormEvent } from 'react'
import { Loader2, Plus } from 'lucide-react'
import { Badge, Button, CategoryIcon, Icon, Input, Label } from '@/components/atoms'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { extractApiErrorMessage } from '@/services'
import type { Category, CategoryType } from '@/types'

interface CategoriesPageProps {
  categories: Category[]
  onCreateCategory: (values: {
    name: string
    type: CategoryType
    color: string
    icon: string
  }) => Promise<void>
}

export function CategoriesPage({
  categories,
  onCreateCategory,
}: CategoriesPageProps) {
  const [name, setName] = useState('')
  const [type, setType] = useState<CategoryType>('EXPENSE')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const expenseCategories = categories.filter((c) => c.type === 'EXPENSE')
  const incomeCategories = categories.filter((c) => c.type === 'INCOME')

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setError(null)
    if (!name.trim()) return

    setSubmitting(true)
    try {
      await onCreateCategory({
        name: name.trim(),
        type,
        color: type === 'EXPENSE' ? '#e11d48' : '#0f766e',
        icon: type === 'EXPENSE' ? 'shopping-bag' : 'banknote',
      })
      setName('')
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tạo danh mục mới.'))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-border shadow-none">
        <CardHeader>
          <CardTitle className="text-base font-semibold">
            Thêm danh mục cá nhân
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <form
            onSubmit={(e) => void handleSubmit(e)}
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
          >
            <div className="flex-1 space-y-1.5">
              <Label htmlFor="cat-name">Tên danh mục</Label>
              <Input
                id="cat-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ví dụ: Cà phê sáng, Thú cưng..."
                disabled={submitting}
                required
              />
            </div>

            <div className="w-full space-y-1.5 sm:w-44">
              <Label>Loại danh mục</Label>
              <Select
                value={type}
                onValueChange={(v) => setType(v as CategoryType)}
                disabled={submitting}
              >
                <SelectTrigger className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="EXPENSE">Chi tiêu</SelectItem>
                  <SelectItem value="INCOME">Thu nhập</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button type="submit" disabled={submitting}>
              {submitting ? (
                <Icon icon={Loader2} className="animate-spin" />
              ) : (
                <Icon icon={Plus} />
              )}
              Thêm danh mục
            </Button>
          </form>

          {error && (
            <p className="rounded-md bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600">
              {error}
            </p>
          )}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border shadow-none">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Danh mục Chi tiêu ({expenseCategories.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {expenseCategories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <CategoryIcon iconName={cat.icon} color={cat.color} />
                  <span className="text-sm font-medium text-foreground">
                    {cat.name}
                  </span>
                </div>
                <Badge variant={cat.isDefault ? 'secondary' : 'outline'}>
                  {cat.isDefault ? 'Mặc định' : 'Cá nhân'}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border shadow-none">
          <CardHeader>
            <CardTitle className="text-base font-semibold">
              Danh mục Thu nhập ({incomeCategories.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="divide-y divide-border">
            {incomeCategories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between py-2.5 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3">
                  <CategoryIcon iconName={cat.icon} color={cat.color} />
                  <span className="text-sm font-medium text-foreground">
                    {cat.name}
                  </span>
                </div>
                <Badge variant={cat.isDefault ? 'secondary' : 'outline'}>
                  {cat.isDefault ? 'Mặc định' : 'Cá nhân'}
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
