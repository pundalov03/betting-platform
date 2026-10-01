import axios, { AxiosError, AxiosHeaders } from 'axios'
import { SESSION_EXPIRED_EVENT, sessionStore } from '@/lib/session'
import type { ProblemDetails } from './types'

const baseURL = `${import.meta.env.VITE_API_URL ?? ''}/api`

export const api = axios.create({
  baseURL,
  timeout: 15_000,
  headers: { 'Content-Type': 'application/json' },
})

// Attach the bearer token to every outgoing request.
api.interceptors.request.use((config) => {
  const token = sessionStore.token()
  if (token) {
    const headers = AxiosHeaders.from(config.headers)
    headers.set('Authorization', `Bearer ${token}`)
    config.headers = headers
  }
  return config
})

// An expired or revoked token ends the session everywhere in the app.
api.interceptors.response.use(
  (response) => response,
  (error: AxiosError) => {
    const isAuthCall = error.config?.url?.startsWith('/auth/login') || error.config?.url?.startsWith('/auth/register')
    if (error.response?.status === 401 && !isAuthCall && sessionStore.token()) {
      sessionStore.clear()
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT))
    }
    return Promise.reject(error)
  },
)

export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError<ProblemDetails>(error)) {
    if (!error.response) {
      return 'Cannot reach the server. Check your connection and try again.'
    }

    const data = error.response.data
    if (data?.errors) {
      const first = Object.values(data.errors).flat()[0]
      if (first) return first
    }
    if (data?.detail) return data.detail
    if (error.response.status === 403) return 'You do not have permission to do that.'
    if (data?.title) return data.title
  }

  if (error instanceof Error && error.message) return error.message
  return fallback
}
