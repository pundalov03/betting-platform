import { Crown, Medal, Trophy } from 'lucide-react'
import { getErrorMessage } from '@/api/client'
import { useLeaderboard } from '@/api/queries'
import type { LeaderboardEntry } from '@/api/types'
import { useAuth } from '@/auth/auth-context'
import { EmptyState, ErrorState, PageHeader } from '@/components/common/states'
import { Avatar } from '@/components/events/CommentsSection'
import { Card } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'

const PODIUM_STYLES = [
  { ring: 'ring-amber-400/60', icon: Crown, iconClass: 'text-amber-500', height: 'sm:pt-0' },
  { ring: 'ring-slate-400/60', icon: Medal, iconClass: 'text-slate-400', height: 'sm:pt-8' },
  { ring: 'ring-orange-400/60', icon: Medal, iconClass: 'text-orange-500', height: 'sm:pt-12' },
]

export default function LeaderboardPage() {
  const { user } = useAuth()
  const { data, isPending, error, refetch } = useLeaderboard()

  return (
    <div>
      <PageHeader title="Leaderboard" description="Top predictors ranked by total winnings from correct predictions." />

      {isPending ? (
        <div className="space-y-3">
          <Skeleton className="h-44 rounded-xl" />
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-14 rounded-lg" />
          ))}
        </div>
      ) : error ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
      ) : data.length === 0 ? (
        <EmptyState icon={<Trophy className="size-5" />} title="No players yet" />
      ) : (
        <div className="space-y-8">
          <Podium entries={data.slice(0, 3)} currentUserId={user?.id} />
          {data.length > 3 && (
            <Card className="gap-0 overflow-hidden py-0">
              <table className="w-full text-sm">
                <thead className="bg-muted/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <tr>
                    <th className="w-16 px-5 py-3">#</th>
                    <th className="px-5 py-3">Player</th>
                    <th className="hidden px-5 py-3 text-right sm:table-cell">Bets</th>
                    <th className="hidden px-5 py-3 text-right sm:table-cell">Won</th>
                    <th className="px-5 py-3 text-right">Winnings</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.slice(3).map((entry) => (
                    <tr key={entry.userId} className={cn(entry.userId === user?.id && 'bg-accent/60')}>
                      <td className="px-5 py-3 font-semibold text-muted-foreground">{entry.rank}</td>
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={entry.username} />
                          <span className="font-medium">
                            {entry.username}
                            {entry.userId === user?.id && <span className="text-muted-foreground"> (you)</span>}
                          </span>
                        </div>
                      </td>
                      <td className="hidden px-5 py-3 text-right tabular-nums sm:table-cell">{entry.betsCount}</td>
                      <td className="hidden px-5 py-3 text-right tabular-nums sm:table-cell">{entry.wonBetsCount}</td>
                      <td className="px-5 py-3 text-right font-semibold tabular-nums">{formatMoney(entry.totalWinnings)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          )}
        </div>
      )}
    </div>
  )
}

function Podium({ entries, currentUserId }: { entries: LeaderboardEntry[]; currentUserId?: number }) {
  // Visual order on wide screens: 2nd, 1st, 3rd.
  const order = [1, 0, 2].filter((i) => i < entries.length)

  return (
    <div className="grid gap-4 sm:grid-cols-3 sm:items-start">
      {order.map((index) => {
        const entry = entries[index]
        const style = PODIUM_STYLES[index]
        const Icon = style.icon
        return (
          <div key={entry.userId} className={cn(style.height, index === 0 ? 'order-first sm:order-none' : '')}>
            <Card
              className={cn(
                'items-center gap-3 text-center ring-2',
                style.ring,
                entry.userId === currentUserId && 'bg-accent',
              )}
            >
              <Icon className={cn('size-7', style.iconClass)} />
              <Avatar name={entry.username} />
              <div>
                <p className="font-semibold">{entry.username}</p>
                <p className="text-xs text-muted-foreground">
                  {entry.wonBetsCount} won · {entry.betsCount} bet{entry.betsCount === 1 ? '' : 's'}
                </p>
              </div>
              <p className="text-xl font-bold tabular-nums text-primary">{formatMoney(entry.totalWinnings)}</p>
            </Card>
          </div>
        )
      })}
    </div>
  )
}
