import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { betsApi, eventsApi, statsApi } from './endpoints'
import type { EventStatusFilter } from './types'

export const queryKeys = {
  events: ['events'] as const,
  eventList: (status: EventStatusFilter) => ['events', 'list', status] as const,
  event: (id: number) => ['events', 'detail', id] as const,
  popular: ['stats', 'popular'] as const,
  leaderboard: ['stats', 'leaderboard'] as const,
  myBets: ['bets', 'my'] as const,
  me: ['auth', 'me'] as const,
}

/** How often live data (pools, odds) is refreshed in the background. */
const LIVE_REFRESH_MS = 5_000

export function useEvents(status: EventStatusFilter) {
  return useQuery({
    queryKey: queryKeys.eventList(status),
    queryFn: () => eventsApi.list(status),
    placeholderData: keepPreviousData,
    refetchInterval: LIVE_REFRESH_MS * 3,
  })
}

export function useEvent(id: number) {
  return useQuery({
    queryKey: queryKeys.event(id),
    queryFn: () => eventsApi.get(id),
    enabled: Number.isFinite(id) && id > 0,
    refetchInterval: LIVE_REFRESH_MS,
  })
}

export function usePopularEvents() {
  return useQuery({
    queryKey: queryKeys.popular,
    queryFn: statsApi.popularEvents,
    refetchInterval: LIVE_REFRESH_MS * 6,
  })
}

export function useLeaderboard() {
  return useQuery({
    queryKey: queryKeys.leaderboard,
    queryFn: statsApi.leaderboard,
    refetchInterval: LIVE_REFRESH_MS * 6,
  })
}

export function useMyBets(enabled: boolean) {
  return useQuery({
    queryKey: queryKeys.myBets,
    queryFn: betsApi.mine,
    enabled,
  })
}
