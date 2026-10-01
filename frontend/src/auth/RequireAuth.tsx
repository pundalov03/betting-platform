import { Navigate, Outlet, useLocation } from 'react-router'
import type { Role } from '@/api/types'
import { useAuth } from './auth-context'

/** Layout route that only renders its children for signed-in users (optionally with a given role). */
export function RequireAuth({ role }: { role?: Role }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (role && user.role !== role) {
    return <Navigate to="/" replace />
  }

  return <Outlet />
}

/**
 * Layout route for pages that make no sense once signed in (login, register).
 * It also performs the redirect right after a successful sign-in.
 */
export function GuestOnly() {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) return <Outlet />

  const from = (location.state as { from?: string } | null)?.from
  return <Navigate to={from ?? (user.role === 'Admin' ? '/admin' : '/')} replace />
}
