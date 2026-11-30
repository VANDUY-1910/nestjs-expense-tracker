import type { DecimalAmount } from '@/types'

const vndFormatter = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

const compactNumberFormatter = new Intl.NumberFormat('vi-VN', {
  maximumFractionDigits: 1,
})

export function toNumericAmount(value: DecimalAmount): number {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0
  }
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : 0
}

export function formatVnd(value: DecimalAmount): string {
  return vndFormatter.format(toNumericAmount(value))
}

export function formatVndCompact(value: number): string {
  if (Math.abs(value) >= 1_000_000_000) {
    return `${compactNumberFormatter.format(value / 1_000_000_000)} tỷ`
  }
  if (Math.abs(value) >= 1_000_000) {
    return `${compactNumberFormatter.format(value / 1_000_000)} tr`
  }
  if (Math.abs(value) >= 1_000) {
    return `${compactNumberFormatter.format(value / 1_000)} k`
  }
  return `${value}`
}

export function formatShortDate(isoDate: string): string {
  const date = new Date(isoDate)
  return new Intl.DateTimeFormat('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}
