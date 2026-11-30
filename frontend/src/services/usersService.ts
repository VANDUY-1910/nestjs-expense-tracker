import type { User } from '@/types'
import { apiClient } from './apiClient'

export interface UpdateProfilePayload {
  fullName?: string
  avatarUrl?: string
  defaultCurrency?: string
}

export const usersService = {
  async getMe(): Promise<User> {
    const { data } = await apiClient.get<User>('/users/me')
    return data
  },

  async updateMe(payload: UpdateProfilePayload): Promise<User> {
    const { data } = await apiClient.patch<User>('/users/me', payload)
    return data
  },
}
