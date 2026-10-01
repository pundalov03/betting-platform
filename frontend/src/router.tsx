import type { ComponentType } from 'react'
import { createBrowserRouter } from 'react-router'
import { GuestOnly, RequireAuth } from '@/auth/RequireAuth'
import { AppLayout } from '@/components/layout/AppLayout'
import HomePage from '@/pages/HomePage'
import NotFoundPage from '@/pages/NotFoundPage'

// Secondary pages are split into their own chunks and fetched on first navigation.
const page = (load: () => Promise<{ default: ComponentType }>) => async () => ({
  Component: (await load()).default,
})

export const router = createBrowserRouter([
  {
    element: <AppLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'events/:id', lazy: page(() => import('@/pages/EventDetailsPage')) },
      { path: 'leaderboard', lazy: page(() => import('@/pages/LeaderboardPage')) },
      {
        element: <GuestOnly />,
        children: [
          { path: 'login', lazy: page(() => import('@/pages/auth/LoginPage')) },
          { path: 'register', lazy: page(() => import('@/pages/auth/RegisterPage')) },
        ],
      },
      {
        element: <RequireAuth />,
        children: [{ path: 'my-bets', lazy: page(() => import('@/pages/MyBetsPage')) }],
      },
      {
        element: <RequireAuth role="Admin" />,
        children: [{ path: 'admin', lazy: page(() => import('@/pages/AdminDashboardPage')) }],
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
])
