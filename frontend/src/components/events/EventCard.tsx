import { Link } from 'react-router'
import { ArrowRight, Coins, Users } from 'lucide-react'
import type { EventSummary } from '@/api/types'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'
import { formatMoney, timeAgo } from '@/lib/format'
import { EventStatusBadge } from './EventStatusBadge'
import { OutcomeOddsList } from './OutcomeOddsList'

export function EventCard({ event }: { event: EventSummary }) {
  const visibleOutcomes = event.outcomes.slice(0, 4)
  const hidden = event.outcomes.length - visibleOutcomes.length

  return (
    <Link to={`/events/${event.id}`} className="group block focus-visible:outline-none">
      <Card className="h-full transition-all group-hover:-translate-y-0.5 group-hover:shadow-md group-focus-visible:ring-[3px] group-focus-visible:ring-ring/50">
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <EventStatusBadge isClosed={event.isClosed} isCancelled={event.isCancelled} />
            <span className="text-xs text-muted-foreground">{timeAgo(event.createdAt)}</span>
          </div>
          <CardTitle className="line-clamp-2 text-base">{event.title}</CardTitle>
          {event.description && (
            <p className="line-clamp-2 text-sm text-muted-foreground">{event.description}</p>
          )}
        </CardHeader>
        <CardContent className="flex-1">
          <OutcomeOddsList outcomes={visibleOutcomes} totalPool={event.totalPool} isClosed={event.isClosed} compact />
          {hidden > 0 && <p className="mt-2 text-xs text-muted-foreground">+{hidden} more outcomes</p>}
        </CardContent>
        <CardFooter className="justify-between text-sm text-muted-foreground">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 font-medium text-foreground tabular-nums">
              <Coins className="size-4 text-primary" />
              {formatMoney(event.totalPool)}
            </span>
            <span className="flex items-center gap-1.5 tabular-nums">
              <Users className="size-4" />
              {event.betsCount}
            </span>
          </div>
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </CardFooter>
      </Card>
    </Link>
  )
}
