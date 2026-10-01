import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { authApi } from '@/api/endpoints'
import { queryKeys } from '@/api/queries'
import type { AuthResponse, LoginRequest, RegisterRequest, User } from '@/api/types'
import { SESSION_EXPIRED_EVENT, sessionStore, type Session } from '@/lib/session'
import { AuthContext, type AuthContextValue } from './auth-context'

/** Writes a fresh profile into the persisted session so a reload shows the latest balance. */
function persistUser(user: User) {
  const current = sessionStore.read()
  if (current) sessionStore.write({ ...current, user })
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [session, setSession] = useState<Session | null>(() => sessionStore.read())

  // Keep the profile (most importantly the balance) fresh while signed in.
  const { data: profile, refetch } = useQuery({
    queryKey: queryKeys.me,
    queryFn: async () => {
      const user = await authApi.me()
      persistUser(user)
      return user
    },
    enabled: !!session,
    initialData: session?.user,
    initialDataUpdatedAt: 0,
    refetchInterval: 20_000,
    refetchOnWindowFocus: true,
  })

  useEffect(() => {
    const onExpired = () => {
      setSession(null)
      queryClient.removeQueries({ queryKey: queryKeys.me })
      toast.error('Your session has expired. Please sign in again.')
    }
    window.addEventListener(SESSION_EXPIRED_EVENT, onExpired)
    return () => window.removeEventListener(SESSION_EXPIRED_EVENT, onExpired)
  }, [queryClient])

  const startSession = useCallback(
    (response: AuthResponse): User => {
      sessionStore.write(response)
      setSession(response)
      queryClient.setQueryData(queryKeys.me, response.user)
      // Event details contain per-user data ("my bet"), so drop anything cached for the previous visitor.
      void queryClient.invalidateQueries({ queryKey: queryKeys.events })
      return response.user
    },
    [queryClient],
  )

  const login = useCallback(
    async (request: LoginRequest) => startSession(await authApi.login(request)),
    [startSession],
  )

  const register = useCallback(
    async (request: RegisterRequest) => startSession(await authApi.register(request)),
    [startSession],
  )

  const logout = useCallback(() => {
    sessionStore.clear()
    setSession(null)
    queryClient.removeQueries({ queryKey: queryKeys.me })
    queryClient.removeQueries({ queryKey: queryKeys.myBets })
    void queryClient.invalidateQueries({ queryKey: queryKeys.events })
  }, [queryClient])

  const setBalance = useCallback(
    (balance: number) => {
      queryClient.setQueryData<User>(queryKeys.me, (current) => {
        if (!current) return current
        const next = { ...current, balance }
        persistUser(next)
        return next
      })
    },
    [queryClient],
  )

  const refreshUser = useCallback(async () => {
    if (session) await refetch()
  }, [refetch, session])

  const user = session ? (profile ?? session.user) : null

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: !!user,
      isAdmin: user?.role === 'Admin',
      login,
      register,
      logout,
      setBalance,
      refreshUser,
    }),
    [user, login, register, logout, setBalance, refreshUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
