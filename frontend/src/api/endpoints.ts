import { api } from './client'
import type {
  AuthResponse,
  Comment,
  CreateEventRequest,
  EventCancellation,
  EventDetails,
  EventResolution,
  EventStatusFilter,
  EventSummary,
  LeaderboardEntry,
  LoginRequest,
  MyBet,
  PlaceBetRequest,
  PlaceBetResponse,
  PopularEvent,
  RegisterRequest,
  User,
} from './types'

export const authApi = {
  login: (body: LoginRequest) => api.post<AuthResponse>('/auth/login', body).then((r) => r.data),
  register: (body: RegisterRequest) => api.post<AuthResponse>('/auth/register', body).then((r) => r.data),
  me: () => api.get<User>('/auth/me').then((r) => r.data),
}

export const eventsApi = {
  list: (status: EventStatusFilter = 'All') =>
    api.get<EventSummary[]>('/events', { params: { status } }).then((r) => r.data),
  get: (id: number) => api.get<EventDetails>(`/events/${id}`).then((r) => r.data),
  create: (body: CreateEventRequest) => api.post<EventDetails>('/events', body).then((r) => r.data),
  addOutcome: (id: number, title: string) =>
    api.post<EventDetails>(`/events/${id}/outcomes`, { title }).then((r) => r.data),
  resolve: (id: number, winningOutcomeId: number) =>
    api.post<EventResolution>(`/events/${id}/resolve`, { winningOutcomeId }).then((r) => r.data),
  cancel: (id: number) => api.post<EventCancellation>(`/events/${id}/cancel`).then((r) => r.data),
  addComment: (id: number, text: string) =>
    api.post<Comment>(`/events/${id}/comments`, { text }).then((r) => r.data),
}

export const betsApi = {
  place: (body: PlaceBetRequest) => api.post<PlaceBetResponse>('/bets', body).then((r) => r.data),
  mine: () => api.get<MyBet[]>('/bets/my').then((r) => r.data),
}

export const statsApi = {
  popularEvents: () => api.get<PopularEvent[]>('/stats/popular-events').then((r) => r.data),
  leaderboard: () => api.get<LeaderboardEntry[]>('/stats/leaderboard').then((r) => r.data),
}
