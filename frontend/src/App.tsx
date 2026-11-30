import { useState } from 'react'
import { Loader2, RefreshCw } from 'lucide-react'
import { Button, Icon } from '@/components/atoms'
import { TransactionModal, type NavSectionKey } from '@/components/organisms'
import { DashboardLayout } from '@/components/templates'
import { useFinanceStore } from '@/hooks'
import {
  AuthPage,
  BudgetsPage,
  CategoriesPage,
  DashboardPage,
  TransactionsPage,
  WalletsPage,
} from '@/pages'
import type { Transaction } from '@/types'

const SECTION_TITLES: Record<NavSectionKey, string> = {
  dashboard: 'Tổng quan tài chính',
  transactions: 'Sổ giao dịch',
  wallets: 'Ví tiền & Tài khoản',
  categories: 'Danh mục Thu / Chi',
  budgets: 'Ngân sách chi tiêu',
}

export function App() {
  const store = useFinanceStore()
  const [activeSection, setActiveSection] = useState<NavSectionKey>('dashboard')
  const [headerSearch, setHeaderSearch] = useState('')
  const [txModalOpen, setTxModalOpen] = useState(false)
  const [editingTx, setEditingTx] = useState<Transaction | null>(null)
  const [txVersion, setTxVersion] = useState(0)

  if (store.isInitializing) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-sm text-muted-foreground">
        <Icon icon={Loader2} className="mr-2 animate-spin text-primary" />
        Đang khôi phục phiên đăng nhập...
      </div>
    )
  }

  if (!store.isAuthenticated || !store.user) {
    return (
      <AuthPage
        onLogin={store.login}
        onRegister={store.register}
        externalError={store.authError}
      />
    )
  }

  const handleOpenCreateTx = () => {
    setEditingTx(null)
    setTxModalOpen(true)
  }

  const handleOpenEditTx = (tx: Transaction) => {
    setEditingTx(tx)
    setTxModalOpen(true)
  }

  const handleSaveTx = async (
    values: Parameters<typeof store.saveTransaction>[0],
    editingId?: string,
  ) => {
    await store.saveTransaction(values, editingId)
    setTxVersion((v) => v + 1)
  }

  const handleDeleteTx = async (id: string) => {
    await store.deleteTransaction(id)
    setTxVersion((v) => v + 1)
  }

  return (
    <>
      <DashboardLayout
        title={SECTION_TITLES[activeSection]}
        periodLabel={store.currentPeriodLabel}
        activeSection={activeSection}
        onSelectSection={setActiveSection}
        wallets={store.wallets}
        user={store.user}
        onSearch={setHeaderSearch}
        onAddTransaction={handleOpenCreateTx}
        onLogout={store.logout}
      >
        {store.dataError && (
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-700">
            <span>{store.dataError}</span>
            <Button
              variant="outline"
              size="xs"
              onClick={() => void store.refreshData()}
            >
              <Icon icon={RefreshCw} className="size-3" />
              Thử lại
            </Button>
          </div>
        )}

        {store.isLoadingData && store.wallets.length === 0 ? (
          <div className="flex items-center justify-center rounded-xl border border-border bg-card py-16 text-sm text-muted-foreground">
            <Icon icon={Loader2} className="mr-2 animate-spin text-primary" />
            Đang tải dữ liệu từ backend...
          </div>
        ) : (
          <>
            {activeSection === 'dashboard' && (
              <DashboardPage
                summary={store.summary}
                cashflow6Months={store.cashflow6Months}
                categorySpending={store.categorySpending}
                recentTransactions={store.transactions}
                searchQuery={headerSearch}
                onViewAllTransactions={() => setActiveSection('transactions')}
              />
            )}

            {activeSection === 'transactions' && (
              <TransactionsPage
                transactionsVersion={txVersion}
                wallets={store.wallets}
                categories={store.categories}
                initialSearch={headerSearch}
                onOpenCreate={handleOpenCreateTx}
                onOpenEdit={handleOpenEditTx}
                onDelete={handleDeleteTx}
              />
            )}

            {activeSection === 'wallets' && (
              <WalletsPage
                wallets={store.wallets}
                onSaveWallet={store.saveWallet}
                onToggleArchive={store.toggleArchiveWallet}
              />
            )}

            {activeSection === 'budgets' && (
              <BudgetsPage
                budgets={store.budgets}
                categories={store.categories}
                onSaveBudget={store.saveBudget}
                onDeleteBudget={store.deleteBudget}
              />
            )}

            {activeSection === 'categories' && (
              <CategoriesPage
                categories={store.categories}
                onCreateCategory={store.createCategory}
              />
            )}
          </>
        )}
      </DashboardLayout>

      <TransactionModal
        open={txModalOpen}
        onOpenChange={setTxModalOpen}
        wallets={store.wallets}
        categories={store.categories}
        initialTransaction={editingTx}
        onSubmit={handleSaveTx}
      />
    </>
  )
}

export default App
