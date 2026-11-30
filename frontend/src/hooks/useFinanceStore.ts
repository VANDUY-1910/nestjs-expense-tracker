import { useCallback, useEffect, useMemo, useState } from 'react'
import { toNumericAmount } from '@/lib/format'
import {
  AUTH_UNAUTHORIZED_EVENT,
  authService,
  budgetsService,
  categoriesService,
  extractApiErrorMessage,
  getAccessToken,
  transactionsService,
  usersService,
  walletsService,
} from '@/services'
import type {
  BudgetPeriod,
  BudgetWithProgress,
  Category,
  CategorySpendingItem,
  CategoryType,
  DashboardSummary,
  MonthlyCashflowPoint,
  Transaction,
  TransactionType,
  User,
  Wallet,
  WalletType,
} from '@/types'

export interface TransactionFormValues {
  type: TransactionType
  walletId: string
  destinationWalletId?: string | null
  categoryId?: string | null
  amount: number
  note?: string
  transactionDate: string
}

export interface WalletFormValues {
  name: string
  type: WalletType
  currency: string
  initialBalance: number
  color: string
  icon: string
}

export interface BudgetFormValues {
  categoryId: string
  amount: number
  period: BudgetPeriod
  startDate: string
  endDate: string
  alertThreshold: number
}

function getMonthKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

function computePercentChange(current: number, previous: number): number {
  if (previous <= 0) {
    return current > 0 ? 100 : 0
  }
  return Math.round(((current - previous) / previous) * 1000) / 10
}

export function useFinanceStore() {
  const [referenceDate] = useState(() => new Date())
  const [isInitializing, setIsInitializing] = useState(() =>
    Boolean(getAccessToken()),
  )
  const [isAuthenticated, setIsAuthenticated] = useState(() =>
    Boolean(getAccessToken()),
  )
  const [isLoadingData, setIsLoadingData] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)
  const [dataError, setDataError] = useState<string | null>(null)

  const [user, setUser] = useState<User | null>(null)
  const [wallets, setWallets] = useState<Wallet[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [budgets, setBudgets] = useState<BudgetWithProgress[]>([])

  const resetState = useCallback(() => {
    setUser(null)
    setWallets([])
    setCategories([])
    setTransactions([])
    setBudgets([])
    setIsAuthenticated(false)
  }, [])

  const loadAllData = useCallback(async () => {
    setIsLoadingData(true)
    setDataError(null)
    try {
      const [walletsRes, categoriesRes, transactionsRes, budgetsRes] =
        await Promise.all([
          walletsService.getAll(true),
          categoriesService.getAll(),
          transactionsService.getAll({ page: 1, limit: 100 }),
          budgetsService.getAll(),
        ])

      setWallets(walletsRes)
      setCategories(categoriesRes)
      setTransactions(transactionsRes.items)
      setBudgets(budgetsRes)
    } catch (error) {
      setDataError(extractApiErrorMessage(error))
    } finally {
      setIsLoadingData(false)
    }
  }, [])

  useEffect(() => {
    const token = getAccessToken()
    if (!token) {
      return
    }

    let cancelled = false

    const bootstrapSession = async () => {
      try {
        const currentUser = await usersService.getMe()
        if (cancelled) return
        setUser(currentUser)
        setIsAuthenticated(true)
        await loadAllData()
      } catch (error) {
        if (cancelled) return
        setAuthError(extractApiErrorMessage(error))
        resetState()
      } finally {
        if (!cancelled) {
          setIsInitializing(false)
        }
      }
    }

    void bootstrapSession()

    return () => {
      cancelled = true
    }
  }, [loadAllData, resetState])

  useEffect(() => {
    const handleUnauthorized = () => {
      setAuthError('Phiên đăng nhập đã hết hạn hoặc không hợp lệ. Vui lòng đăng nhập lại.')
      resetState()
    }

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized)
    }
  }, [resetState])

  const login = async (email: string, password: string): Promise<void> => {
    setAuthError(null)
    const result = await authService.login({ email, password })
    setUser(result.user)
    setIsAuthenticated(true)
    if (window.location.pathname === '/login') {
      window.history.replaceState(null, '', '/')
    }
    await loadAllData()
  }

  const register = async (
    fullName: string,
    email: string,
    password: string,
  ): Promise<void> => {
    setAuthError(null)
    const result = await authService.register({
      fullName: fullName.trim() || undefined,
      email,
      password,
    })
    setUser(result.user)
    setIsAuthenticated(true)
    if (window.location.pathname === '/login') {
      window.history.replaceState(null, '', '/')
    }
    await loadAllData()
  }

  const logout = () => {
    authService.logout()
    setAuthError(null)
    resetState()
    if (window.location.pathname !== '/login') {
      window.history.replaceState(null, '', '/login')
    }
  }

  const refreshFinancialData = useCallback(async () => {
    const [walletsRes, transactionsRes, budgetsRes] = await Promise.all([
      walletsService.getAll(true),
      transactionsService.getAll({ page: 1, limit: 100 }),
      budgetsService.getAll(),
    ])
    setWallets(walletsRes)
    setTransactions(transactionsRes.items)
    setBudgets(budgetsRes)
  }, [])

  const saveTransaction = async (
    values: TransactionFormValues,
    editingId?: string,
  ): Promise<void> => {
    if (editingId) {
      await transactionsService.update(editingId, {
        type: values.type,
        walletId: values.walletId,
        destinationWalletId:
          values.type === 'TRANSFER' ? (values.destinationWalletId ?? null) : null,
        categoryId:
          values.type === 'TRANSFER' ? null : (values.categoryId ?? null),
        amount: values.amount,
        note: values.note?.trim() || undefined,
        transactionDate: values.transactionDate,
      })
    } else {
      await transactionsService.create({
        type: values.type,
        walletId: values.walletId,
        ...(values.type === 'TRANSFER' && values.destinationWalletId
          ? { destinationWalletId: values.destinationWalletId }
          : {}),
        ...(values.type !== 'TRANSFER' && values.categoryId
          ? { categoryId: values.categoryId }
          : {}),
        amount: values.amount,
        ...(values.note?.trim() ? { note: values.note.trim() } : {}),
        transactionDate: values.transactionDate,
      })
    }

    await refreshFinancialData()
  }

  const deleteTransaction = async (id: string): Promise<void> => {
    await transactionsService.remove(id)
    await refreshFinancialData()
  }

  const saveWallet = async (
    values: WalletFormValues,
    editingId?: string,
  ): Promise<void> => {
    if (editingId) {
      await walletsService.update(editingId, {
        name: values.name.trim(),
        type: values.type,
        currency: values.currency,
        color: values.color,
        icon: values.icon,
      })
    } else {
      await walletsService.create({
        name: values.name.trim(),
        type: values.type,
        currency: values.currency,
        initialBalance: values.initialBalance,
        color: values.color,
        icon: values.icon,
      })
    }

    const updatedWallets = await walletsService.getAll(true)
    setWallets(updatedWallets)
  }

  const toggleArchiveWallet = async (id: string): Promise<void> => {
    const target = wallets.find((w) => w.id === id)
    if (!target) return

    await walletsService.update(id, { isArchived: !target.isArchived })
    const updatedWallets = await walletsService.getAll(true)
    setWallets(updatedWallets)
  }

  const saveBudget = async (
    values: BudgetFormValues,
    editingId?: string,
  ): Promise<void> => {
    if (editingId) {
      await budgetsService.update(editingId, values)
    } else {
      await budgetsService.create(values)
    }

    const updatedBudgets = await budgetsService.getAll()
    setBudgets(updatedBudgets)
  }

  const deleteBudget = async (id: string): Promise<void> => {
    await budgetsService.remove(id)
    const updatedBudgets = await budgetsService.getAll()
    setBudgets(updatedBudgets)
  }

  const createCategory = async (values: {
    name: string
    type: CategoryType
    color: string
    icon: string
  }): Promise<void> => {
    await categoriesService.create({
      name: values.name.trim(),
      type: values.type,
      color: values.color,
      icon: values.icon,
    })

    const updatedCategories = await categoriesService.getAll()
    setCategories(updatedCategories)
  }

  const summary = useMemo<DashboardSummary>(() => {
    const activeWallets = wallets.filter((w) => !w.isArchived)
    const totalBalance = activeWallets.reduce(
      (sum, w) => sum + toNumericAmount(w.balance),
      0,
    )

    const currentMonthKey = getMonthKey(referenceDate)
    const prevMonthDate = new Date(
      referenceDate.getFullYear(),
      referenceDate.getMonth() - 1,
      1,
    )
    const prevMonthKey = getMonthKey(prevMonthDate)

    let monthlyIncome = 0
    let monthlyExpense = 0
    let prevIncome = 0
    let prevExpense = 0

    for (const tx of transactions) {
      const txKey = getMonthKey(new Date(tx.transactionDate))
      const amt = toNumericAmount(tx.amount)

      if (txKey === currentMonthKey) {
        if (tx.type === 'INCOME') monthlyIncome += amt
        if (tx.type === 'EXPENSE') monthlyExpense += amt
      } else if (txKey === prevMonthKey) {
        if (tx.type === 'INCOME') prevIncome += amt
        if (tx.type === 'EXPENSE') prevExpense += amt
      }
    }

    return {
      totalBalance,
      monthlyIncome,
      monthlyExpense,
      incomeChangePercent: computePercentChange(monthlyIncome, prevIncome),
      expenseChangePercent: computePercentChange(monthlyExpense, prevExpense),
      walletCount: activeWallets.length,
      currency: user?.defaultCurrency ?? 'VND',
    }
  }, [wallets, transactions, user, referenceDate])

  const cashflow6Months = useMemo<MonthlyCashflowPoint[]>(() => {
    const buckets: Array<{ key: string; label: string; income: number; expense: number }> =
      []

    for (let offset = 5; offset >= 0; offset -= 1) {
      const d = new Date(
        referenceDate.getFullYear(),
        referenceDate.getMonth() - offset,
        1,
      )
      buckets.push({
        key: getMonthKey(d),
        label: `Th${String(d.getMonth() + 1).padStart(2, '0')}`,
        income: 0,
        expense: 0,
      })
    }

    const bucketMap = new Map(buckets.map((b) => [b.key, b]))

    for (const tx of transactions) {
      const key = getMonthKey(new Date(tx.transactionDate))
      const bucket = bucketMap.get(key)
      if (!bucket) continue

      const amt = toNumericAmount(tx.amount)
      if (tx.type === 'INCOME') bucket.income += amt
      if (tx.type === 'EXPENSE') bucket.expense += amt
    }

    return buckets.map(({ label, income, expense }) => ({
      month: label,
      income,
      expense,
    }))
  }, [transactions, referenceDate])

  const categorySpending = useMemo<CategorySpendingItem[]>(() => {
    const currentMonthKey = getMonthKey(referenceDate)
    const grouped = new Map<
      string,
      { name: string; icon: string; color: string; amount: number }
    >()

    for (const tx of transactions) {
      if (tx.type !== 'EXPENSE') continue
      if (getMonthKey(new Date(tx.transactionDate)) !== currentMonthKey) continue

      const key = tx.categoryId ?? 'uncategorized'
      const existing = grouped.get(key)
      const amt = toNumericAmount(tx.amount)

      if (existing) {
        existing.amount += amt
      } else {
        grouped.set(key, {
          name: tx.category?.name ?? 'Không phân loại',
          icon: tx.category?.icon ?? 'circle-ellipsis',
          color: tx.category?.color ?? '#64748b',
          amount: amt,
        })
      }
    }

    const totalExpense = Array.from(grouped.values()).reduce(
      (sum, item) => sum + item.amount,
      0,
    )

    return Array.from(grouped.entries())
      .map(([categoryId, item]) => ({
        categoryId,
        name: item.name,
        icon: item.icon,
        color: item.color,
        amount: item.amount,
        percentage: totalExpense > 0 ? (item.amount / totalExpense) * 100 : 0,
      }))
      .sort((a, b) => b.amount - a.amount)
  }, [transactions, referenceDate])

  const currentPeriodLabel = `Tháng ${referenceDate.getMonth() + 1}, ${referenceDate.getFullYear()}`

  return {
    currentPeriodLabel,
    isInitializing,
    isAuthenticated,
    isLoadingData,
    authError,
    dataError,
    clearDataError: () => setDataError(null),
    user,
    wallets,
    categories,
    transactions,
    budgets,
    summary,
    cashflow6Months,
    categorySpending,
    login,
    register,
    logout,
    refreshData: loadAllData,
    saveTransaction,
    deleteTransaction,
    saveWallet,
    toggleArchiveWallet,
    saveBudget,
    deleteBudget,
    createCategory,
  }
}
