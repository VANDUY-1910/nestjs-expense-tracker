import type { BudgetPeriod, BudgetWithProgress } from '@/types'
import { apiClient } from './apiClient'

export interface CreateBudgetPayload {
  categoryId: string
  amount: number
  period?: BudgetPeriod
  startDate: string
  endDate: string
  alertThreshold?: number
}

export interface UpdateBudgetPayload {
  categoryId?: string
  amount?: number
  period?: BudgetPeriod
  startDate?: string
  endDate?: string
  alertThreshold?: number
}

export const budgetsService = {
  async getAll(): Promise<BudgetWithProgress[]> {
    const { data } = await apiClient.get<BudgetWithProgress[]>('/budgets')
    return data
  },

  async create(payload: CreateBudgetPayload): Promise<BudgetWithProgress> {
    const { data } = await apiClient.post<BudgetWithProgress>('/budgets', payload)
    return data
  },

  async update(
    id: string,
    payload: UpdateBudgetPayload,
  ): Promise<BudgetWithProgress> {
    const { data } = await apiClient.patch<BudgetWithProgress>(
      `/budgets/${id}`,
      payload,
    )
    return data
  },

  async remove(id: string): Promise<{ deleted: boolean; id: string }> {
    const { data } = await apiClient.delete<{ deleted: boolean; id: string }>(
      `/budgets/${id}`,
    )
    return data
  },
}
