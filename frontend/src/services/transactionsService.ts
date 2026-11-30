import type { PaginatedResponse, Transaction, TransactionType } from '@/types'
import { apiClient } from './apiClient'

export interface QueryTransactionsParams {
  page?: number
  limit?: number
  walletId?: string
  categoryId?: string
  type?: TransactionType
  startDate?: string
  endDate?: string
  search?: string
}

export interface CreateTransactionPayload {
  walletId: string
  destinationWalletId?: string
  categoryId?: string
  type: TransactionType
  amount: number
  note?: string
  transactionDate?: string
}

export interface UpdateTransactionPayload {
  walletId?: string
  destinationWalletId?: string | null
  categoryId?: string | null
  type?: TransactionType
  amount?: number
  note?: string
  transactionDate?: string
}

export const transactionsService = {
  async getAll(
    params?: QueryTransactionsParams,
  ): Promise<PaginatedResponse<Transaction>> {
    const { data } = await apiClient.get<PaginatedResponse<Transaction>>(
      '/transactions',
      { params },
    )
    return data
  },

  async create(payload: CreateTransactionPayload): Promise<Transaction> {
    const { data } = await apiClient.post<Transaction>('/transactions', payload)
    return data
  },

  async update(
    id: string,
    payload: UpdateTransactionPayload,
  ): Promise<Transaction> {
    const { data } = await apiClient.patch<Transaction>(
      `/transactions/${id}`,
      payload,
    )
    return data
  },

  async remove(id: string): Promise<{ deleted: boolean; id: string }> {
    const { data } = await apiClient.delete<{ deleted: boolean; id: string }>(
      `/transactions/${id}`,
    )
    return data
  },
}
