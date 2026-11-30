import { PieChart as PieChartIcon } from 'lucide-react'
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'
import { Icon } from '@/components/atoms'
import { CategoryShareRow } from '@/components/molecules'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { formatVnd } from '@/lib/format'
import type { CategorySpendingItem } from '@/types'

interface ExpenseCategoryPieChartProps {
  items: CategorySpendingItem[]
}

interface PieTooltipProps {
  active?: boolean
  payload?: Array<{ payload?: CategorySpendingItem }>
}

function CategoryPieTooltip({ active, payload }: PieTooltipProps) {
  const item = payload?.[0]?.payload
  if (!active || !item) {
    return null
  }

  return (
    <div className="rounded-lg border border-border bg-card px-3 py-2 text-xs shadow-md">
      <p className="font-semibold text-foreground">{item.name}</p>
      <p className="mt-1 text-muted-foreground tabular-nums">
        {formatVnd(item.amount)} ({item.percentage.toFixed(1)}%)
      </p>
    </div>
  )
}

export function ExpenseCategoryPieChart({ items }: ExpenseCategoryPieChartProps) {
  const totalSpent = items.reduce((sum, item) => sum + item.amount, 0)

  return (
    <Card className="border-border shadow-none">
      <CardHeader>
        <CardTitle className="text-base font-semibold">Cơ cấu chi tiêu theo danh mục</CardTitle>
        <CardDescription>Phân bổ chi phí trong tháng hiện tại</CardDescription>
      </CardHeader>

      <CardContent className="space-y-5">
        {items.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-lg border border-dashed py-14 text-center">
            <Icon icon={PieChartIcon} className="mb-2 size-6 text-muted-foreground" />
            <p className="text-sm font-medium text-foreground">Chưa có chi tiêu trong tháng</p>
            <p className="mt-1 text-xs text-muted-foreground">
              Biểu đồ sẽ hiển thị khi bạn ghi nhận khoản chi đầu tiên.
            </p>
          </div>
        ) : (
          <>
            <div className="relative h-52 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={items}
                    dataKey="amount"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={58}
                    outerRadius={84}
                    paddingAngle={3}
                    stroke="none"
                  >
                    {items.map((item) => (
                      <Cell key={item.categoryId} fill={item.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CategoryPieTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-xs text-muted-foreground">Tổng chi</span>
                <span className="mt-0.5 text-sm font-semibold text-foreground tabular-nums">
                  {formatVnd(totalSpent)}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              {items.map((item) => (
                <CategoryShareRow key={item.categoryId} item={item} />
              ))}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  )
}
