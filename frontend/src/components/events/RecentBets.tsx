import type { Bet } from '@/api/types'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { formatMoney, formatOdd, timeAgo } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Avatar } from './CommentsSection'

interface RecentBetsProps {
  bets: Bet[]
  isClosed: boolean
  isCancelled: boolean
  currentUserId?: number
}

export function RecentBets({ bets, isClosed, isCancelled, currentUserId }: RecentBetsProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          Bets <span className="text-sm font-normal text-muted-foreground">({bets.length})</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        {bets.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">No bets yet.</p>
        ) : (
          <ul className="max-h-96 divide-y overflow-y-auto">
            {bets.map((bet) => (
              <li
                key={bet.id}
                className={cn(
                  'flex items-center gap-3 py-2.5 text-sm',
                  bet.userId === currentUserId && 'font-medium',
                )}
              >
                <Avatar name={bet.username} />
                <div className="min-w-0 flex-1">
                  <p className="truncate">
                    {bet.username}
                    {bet.userId === currentUserId && <span className="text-muted-foreground"> (you)</span>}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">
                    {bet.outcomeTitle} @ {formatOdd(bet.odd)} · {timeAgo(bet.createdAt)}
                  </p>
                </div>
                <div className="text-right tabular-nums">
                  <p className="font-semibold">{formatMoney(bet.amount)}</p>
                  {isClosed && bet.payout !== null && (
                    <p
                      className={cn(
                        'text-xs',
                        !isCancelled && bet.payout > 0 ? 'text-primary' : 'text-muted-foreground',
                      )}
                    >
                      {isCancelled ? 'refunded' : bet.payout > 0 ? `+${formatMoney(bet.payout)}` : 'lost'}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}
