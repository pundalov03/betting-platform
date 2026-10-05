import { Link, useParams } from 'react-router'
import { ArrowLeft, CalendarClock, Coins, Users } from 'lucide-react'
import { getErrorMessage } from '@/api/client'
import { useEvent } from '@/api/queries'
import { useAuth } from '@/auth/auth-context'
import { ErrorState } from '@/components/common/states'
import { BetPanel } from '@/components/events/BetPanel'
import { CommentsSection } from '@/components/events/CommentsSection'
import { EventStatusBadge } from '@/components/events/EventStatusBadge'
import { OutcomeOddsList } from '@/components/events/OutcomeOddsList'
import { RecentBets } from '@/components/events/RecentBets'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { formatDate, formatMoney } from '@/lib/format'

export default function EventDetailsPage() {
  const { id } = useParams()
  const eventId = Number(id)
  const { user } = useAuth()
  const { data: event, isPending, error, refetch, isFetching } = useEvent(eventId)

  if (isPending) return <EventDetailsSkeleton />
  if (error || !event) {
    return <ErrorState message={getErrorMessage(error, 'Event not found.')} onRetry={() => void refetch()} />
  }

  return (
    <div className="space-y-6">
      <Button asChild variant="ghost" size="sm" className="-ml-3">
        <Link to="/">
          <ArrowLeft /> All events
        </Link>
      </Button>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <EventStatusBadge isClosed={event.isClosed} isCancelled={event.isCancelled} />
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <CalendarClock className="size-4" />
            {event.isClosed && event.closedAt ? `${event.isCancelled ? 'Cancelled' : 'Settled'} ${formatDate(event.closedAt)}` : `Opened ${formatDate(event.createdAt)}`}
          </span>
        </div>
        <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{event.title}</h1>
        {event.description && <p className="max-w-3xl text-muted-foreground">{event.description}</p>}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:grid-rows-[auto_1fr]">
        <div className="lg:col-start-1 lg:row-start-1">
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                {event.isClosed ? 'Final odds' : 'Live odds'}
                {!event.isClosed && (
                  <span
                    className={`size-2 rounded-full bg-primary ${isFetching ? 'animate-ping' : 'animate-pulse'}`}
                    title="Updates automatically"
                  />
                )}
              </CardTitle>
              <div className="flex items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5 font-semibold text-foreground tabular-nums">
                  <Coins className="size-4 text-primary" />
                  {formatMoney(event.totalPool)}
                </span>
                <span className="flex items-center gap-1.5 tabular-nums">
                  <Users className="size-4" /> {event.betsCount}
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <OutcomeOddsList outcomes={event.outcomes} totalPool={event.totalPool} isClosed={event.isClosed} />
              <p className="text-xs text-muted-foreground">
                Odd = total pool ÷ amount staked on the outcome (never below 1.10×, also when an outcome has no bets). A bet locks the odd shown at that moment.
              </p>
            </CardContent>
          </Card>
        </div>

        <aside className="space-y-6 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <BetPanel event={event} />
          <RecentBets
            bets={event.bets}
            isClosed={event.isClosed}
            isCancelled={event.isCancelled}
            currentUserId={user?.id}
          />
        </aside>

        <div className="lg:col-start-1 lg:row-start-2">
          <CommentsSection eventId={event.id} comments={event.comments} />
        </div>
      </div>
    </div>
  )
}

function EventDetailsSkeleton() {
  return (
    <div className="space-y-6">
      <Skeleton className="h-6 w-28" />
      <Skeleton className="h-9 w-2/3" />
      <Skeleton className="h-5 w-1/2" />
      <div className="grid gap-6 lg:grid-cols-[1fr_380px]">
        <Skeleton className="h-80 rounded-xl" />
        <Skeleton className="h-96 rounded-xl" />
      </div>
    </div>
  )
}
