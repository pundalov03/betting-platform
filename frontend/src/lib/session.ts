import type { AuthResponse, User } from '@/api/types'

const STORAGE_KEY = 'oddsly.session'

export interface Session {
  token: string
  expiresAt: string
  user: User
}

export const SESSION_EXPIRED_EVENT = 'oddsly:session-expired'

function isExpired(session: Session) {
  return new Date(session.expiresAt).getTime() <= Date.now()
}

export const sessionStore = {
  read(): Session | null {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      if (!raw) return null
      const session = JSON.parse(raw) as Session
      if (!session.token || isExpired(session)) {
        localStorage.removeItem(STORAGE_KEY)
        return null
      }
      return session
    } catch {
      return null
    }
  },

  write(session: Session | AuthResponse) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    } catch {
      // Storage can be unavailable (private mode, quota); the session then lives in memory only.
    }
  },

  clear() {
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // ignore
    }
  },

  token(): string | null {
    return this.read()?.token ?? null
  },
}
