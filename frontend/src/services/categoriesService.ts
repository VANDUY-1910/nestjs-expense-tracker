import type { Category, CategoryType } from '@/types'
import { apiClient } from './apiClient'

export interface CreateCategoryPayload {
  name: string
  type: CategoryType
  icon?: string
  color?: string
}

export const categoriesService = {
  async getAll(type?: CategoryType): Promise<Category[]> {
    const { data } = await apiClient.get<Category[]>('/categories', {
      params: type ? { type } : undefined,
    })
    return data
  },

  async create(payload: CreateCategoryPayload): Promise<Category> {
    const { data } = await apiClient.post<Category>('/categories', payload)
    return data
  },
}
