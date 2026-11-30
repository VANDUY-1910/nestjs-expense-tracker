import type { User } from '@/types'
import { apiClient, clearAccessToken, setAccessToken } from './apiClient'

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  email: string
  password: string
  fullName?: string
  defaultCurrency?: string
}

export interface AuthResponse {
  accessToken: string
  tokenType: string
  expiresIn: string
  user: User
}

export const authService = {
  async login(payload: LoginPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/login', payload)
    setAccessToken(data.accessToken)
    return data
  },

  async register(payload: RegisterPayload): Promise<AuthResponse> {
    const { data } = await apiClient.post<AuthResponse>('/auth/register', payload)
    setAccessToken(data.accessToken)
    return data
  },

  logout(): void {
    clearAccessToken()
  },
}
