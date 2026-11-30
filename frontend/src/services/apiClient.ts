import axios, { AxiosError } from 'axios'

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ?? 'http://localhost:3000/api/v1'

export const ACCESS_TOKEN_STORAGE_KEY = 'expense_tracker_access_token'
export const AUTH_UNAUTHORIZED_EVENT = 'auth:unauthorized'

export function getAccessToken(): string | null {
  try {
    return window.localStorage.getItem(ACCESS_TOKEN_STORAGE_KEY)
  } catch {
    return null
  }
}

export function setAccessToken(token: string): void {
  try {
    window.localStorage.setItem(ACCESS_TOKEN_STORAGE_KEY, token)
  } catch {
    // Ignore storage errors in restricted environments
  }
}

export function clearAccessToken(): void {
  try {
    window.localStorage.removeItem(ACCESS_TOKEN_STORAGE_KEY)
  } catch {
    // Ignore storage errors
  }
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use(
  (config) => {
    const token = getAccessToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => Promise.reject(error),
)

apiClient.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const status = error.response?.status
    const requestUrl = error.config?.url ?? ''
    const isAuthEndpoint =
      requestUrl.includes('/auth/login') || requestUrl.includes('/auth/register')

    if (status === 401 && !isAuthEndpoint) {
      clearAccessToken()
      if (window.location.pathname !== '/login') {
        window.history.replaceState(null, '', '/login')
      }
      window.dispatchEvent(new CustomEvent(AUTH_UNAUTHORIZED_EVENT))
    }

    return Promise.reject(error)
  },
)

interface BackendErrorPayload {
  message?: string | string[]
  error?: string
}

export function extractApiErrorMessage(
  error: unknown,
  fallback = 'Không thể kết nối đến máy chủ. Vui lòng thử lại.',
): string {
  if (axios.isAxiosError<BackendErrorPayload>(error)) {
    const payload = error.response?.data
    if (payload?.message) {
      return Array.isArray(payload.message)
        ? payload.message.join(', ')
        : payload.message
    }
    if (error.message) {
      return error.message
    }
  }

  if (error instanceof Error && error.message) {
    return error.message
  }

  return fallback
}
