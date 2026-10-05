import { Link } from 'react-router'
import { ListChecks } from 'lucide-react'
import { getErrorMessage } from '@/api/client'
import { useMyBets } from '@/api/queries'
import type { MyBet } from '@/api/types'
import { EmptyState, ErrorState, PageHeader } from '@/components/common/states'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatMoney, formatOdd, timeAgo } from '@/lib/format'

function BetStatus({ bet }: { bet: MyBet }) {
  if (!bet.eventIsClosed) return <Badge variant="warning">Pending</Badge>
  if (bet.eventIsCancelled) return <Badge variant="secondary">Refunded</Badge>
  if (bet.isWon) return <Badge variant="success">Won</Badge>
  return <Badge variant="destructive">Lost</Badge>
}

export default function MyBetsPage() {
  const { data, isPending, error, refetch } = useMyBets(true)

  const settled = data?.filter((b) => b.eventIsClosed) ?? []
  const staked = settled.reduce((sum, b) => sum + b.amount, 0)
  const returned = settled.reduce((sum, b) => sum + (b.payout ?? 0), 0)
  const profit = returned - staked

  return (
    <div>
      <PageHeader title="My bets" description="Every bet you've placed and how it played out." />

      {isPending ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }, (_, i) => (
            <Skeleton key={i} className="h-20 rounded-xl" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
      ) : data.length === 0 ? (
        <EmptyState
          icon={<ListChecks className="size-5" />}
          title="You haven't placed any bets yet"
          description="Pick an event and back the outcome you believe in."
          action={
            <Button asChild size="sm">
              <Link to="/">Browse events</Link>
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <SummaryTile label="Total bets" value={String(data.length)} />
            <SummaryTile label="Settled stakes" value={formatMoney(staked)} />
            <SummaryTile
              label="Net result"
              value={`${profit >= 0 ? '+' : '−'}${formatMoney(Math.abs(profit))}`}
              tone={profit > 0 ? 'positive' : profit < 0 ? 'negative' : undefined}
            />
          </div>

          <ul className="space-y-3">
            {data.map((bet) => (
              <li key={bet.id}>
                <Link to={`/events/${bet.eventId}`} className="block">
                  <Card className="py-4 transition-shadow hover:shadow-md">
                    <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-medium">{bet.eventTitle}</p>
                        <p className="text-sm text-muted-foreground">
                          {bet.outcomeTitle} @ {formatOdd(bet.odd)} · {timeAgo(bet.createdAt)}
                        </p>
                      </div>
                      <div className="flex items-center gap-4 sm:justify-end">
                        <div className="text-right text-sm tabular-nums">
                          <p className="font-semibold">{formatMoney(bet.amount)}</p>
                          {bet.payout !== null && bet.payout > 0 && (
                            <p className="text-xs text-primary">+{formatMoney(bet.payout)}</p>
                          )}
                        </div>
                        <BetStatus bet={bet} />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function SummaryTile({ label, value, tone }: { label: string; value: string; tone?: 'positive' | 'negative' }) {
  return (
    <Card className="gap-1 px-5 py-4">
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p
        className={
          tone === 'positive'
            ? 'text-xl font-bold tabular-nums text-primary'
            : tone === 'negative'
              ? 'text-xl font-bold tabular-nums text-destructive'
              : 'text-xl font-bold tabular-nums'
        }
      >
        {value}
      </p>
    </Card>
  )
}
