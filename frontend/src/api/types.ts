export type Role = 'User' | 'Admin'

export interface User {
  id: number
  username: string
  email: string
  role: Role
  balance: number
}

export interface AuthResponse {
  token: string
  expiresAt: string
  user: User
}

export interface LoginRequest {
  login: string
  password: string
}

export interface RegisterRequest {
  username: string
  email: string
  password: string
}

export interface Outcome {
  id: number
  title: string
  totalAmount: number
  betsCount: number
  odd: number
  isWinner: boolean
}

export interface EventSummary {
  id: number
  title: string
  description: string
  createdAt: string
  isClosed: boolean
  isCancelled: boolean
  closedAt: string | null
  winningOutcomeId: number | null
  totalPool: number
  betsCount: number
  outcomes: Outcome[]
}

export interface Bet {
  id: number
  userId: number
  username: string
  eventId: number
  outcomeId: number
  outcomeTitle: string
  amount: number
  odd: number
  payout: number | null
  createdAt: string
}

export interface Comment {
  id: number
  userId: number
  username: string
  eventId: number
  text: string
  createdAt: string
}

export interface EventDetails extends EventSummary {
  bets: Bet[]
  comments: Comment[]
  myBet: Bet | null
}

export type EventStatusFilter = 'All' | 'Open' | 'Closed'

export interface CreateEventRequest {
  title: string
  description: string
  outcomes: string[]
}

export interface EventCancellation {
  eventId: number
  refundedBets: number
  totalRefunded: number
}

export interface EventResolution {
  eventId: number
  winningOutcomeId: number
  totalPool: number
  winningPool: number
  winnersCount: number
  totalPaidOut: number
}

export interface PlaceBetRequest {
  eventId: number
  outcomeId: number
  amount: number
  expectedOdd?: number
}

export interface PlaceBetResponse {
  bet: Bet
  balance: number
}

export interface MyBet {
  id: number
  eventId: number
  eventTitle: string
  eventIsClosed: boolean
  eventIsCancelled: boolean
  outcomeId: number
  outcomeTitle: string
  isWon: boolean | null
  amount: number
  odd: number
  payout: number | null
  createdAt: string
}

export interface PopularEvent {
  id: number
  title: string
  isClosed: boolean
  isCancelled: boolean
  createdAt: string
  totalPool: number
  betsCount: number
}

export interface LeaderboardEntry {
  rank: number
  userId: number
  username: string
  totalWinnings: number
  betsCount: number
  wonBetsCount: number
}

export interface ProblemDetails {
  type?: string
  title?: string
  status?: number
  detail?: string
  errors?: Record<string, string[]>
}
