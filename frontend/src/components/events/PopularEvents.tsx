import { Link } from 'react-router'
import { Flame } from 'lucide-react'
import { getErrorMessage } from '@/api/client'
import { usePopularEvents } from '@/api/queries'
import { Skeleton } from '@/components/ui/skeleton'
import { formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'

export function PopularEvents() {
  const { data, isPending, error } = usePopularEvents()

  return (
    <section className="space-y-4">
      <div className="flex items-center gap-2">
        <Flame className="size-5 text-orange-500" />
        <h2 className="text-lg font-semibold tracking-tight">Popular right now</h2>
      </div>

      {isPending ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-24" />
          ))}
        </div>
      ) : error ? (
        <p className="text-sm text-muted-foreground">{getErrorMessage(error)}</p>
      ) : data.length === 0 ? (
        <p className="rounded-xl border border-dashed px-4 py-6 text-center text-sm text-muted-foreground">
          No bets yet — be the first to get the action going.
        </p>
      ) : (
        <ol className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
          {data.map((event, index) => (
            <li key={event.id}>
              <Link
                to={`/events/${event.id}`}
                className={cn(
                  'group flex h-full flex-col justify-between gap-3 rounded-xl border bg-card p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md',
                  index === 0 && 'border-primary/40 bg-gradient-to-br from-accent to-card',
                )}
              >
                <div className="flex items-start gap-2">
                  <span className="text-xs font-bold text-muted-foreground">#{index + 1}</span>
                  <span className="line-clamp-2 text-sm font-medium leading-snug group-hover:text-primary">
                    {event.title}
                  </span>
                </div>
                <div className="flex items-end justify-between text-xs text-muted-foreground">
                  <span className="text-base font-semibold text-foreground tabular-nums">
                    {formatMoney(event.totalPool)}
                  </span>
                  <span>
                    {event.betsCount} bet{event.betsCount === 1 ? '' : 's'}
                    {event.isClosed && (event.isCancelled ? ' · cancelled' : ' · settled')}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
