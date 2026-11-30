import type { Wallet, WalletType } from '@/types'
import { apiClient } from './apiClient'

export interface CreateWalletPayload {
  name: string
  type?: WalletType
  currency?: string
  initialBalance?: number
  icon?: string
  color?: string
}

export interface UpdateWalletPayload {
  name?: string
  type?: WalletType
  currency?: string
  icon?: string
  color?: string
  isArchived?: boolean
}

export const walletsService = {
  async getAll(includeArchived = true): Promise<Wallet[]> {
    const { data } = await apiClient.get<Wallet[]>('/wallets', {
      params: { includeArchived },
    })
    return data
  },

  async create(payload: CreateWalletPayload): Promise<Wallet> {
    const { data } = await apiClient.post<Wallet>('/wallets', payload)
    return data
  },

  async update(id: string, payload: UpdateWalletPayload): Promise<Wallet> {
    const { data } = await apiClient.patch<Wallet>(`/wallets/${id}`, payload)
    return data
  },

  async remove(id: string): Promise<{ deleted: boolean; id: string }> {
    const { data } = await apiClient.delete<{ deleted: boolean; id: string }>(
      `/wallets/${id}`,
    )
    return data
  },
}
