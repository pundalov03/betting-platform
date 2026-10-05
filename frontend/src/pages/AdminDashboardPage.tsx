import { Link } from 'react-router'
import { Activity, CheckCircle2, Coins, ExternalLink } from 'lucide-react'
import { getErrorMessage } from '@/api/client'
import { useEvents } from '@/api/queries'
import type { EventSummary } from '@/api/types'
import { AddOutcomeDialog } from '@/components/admin/AddOutcomeDialog'
import { CreateEventForm } from '@/components/admin/CreateEventForm'
import { CancelEventDialog } from '@/components/admin/CancelEventDialog'
import { ResolveEventDialog } from '@/components/admin/ResolveEventDialog'
import { EmptyState, ErrorState, PageHeader } from '@/components/common/states'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { formatDate, formatMoney, formatOdd } from '@/lib/format'

export default function AdminDashboardPage() {
  const { data, isPending, error, refetch } = useEvents('All')

  const open = data?.filter((e) => !e.isClosed) ?? []
  const closed = data?.filter((e) => e.isClosed) ?? []
  const livePool = open.reduce((sum, e) => sum + e.totalPool, 0)

  return (
    <div>
      <PageHeader title="Admin dashboard" description="Create events, manage outcomes and settle results." />

      <div className="mb-8 grid gap-4 sm:grid-cols-3">
        <StatTile icon={Activity} label="Live events" value={String(open.length)} />
        <StatTile icon={Coins} label="Money in live pools" value={formatMoney(livePool)} />
        <StatTile icon={CheckCircle2} label="Settled events" value={String(closed.length)} />
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[400px_1fr]">
        <CreateEventForm />

        <Card>
          <CardHeader>
            <CardTitle>Events</CardTitle>
            <CardDescription>Resolve an event once its result is known.</CardDescription>
          </CardHeader>
          <CardContent>
            {isPending ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }, (_, i) => (
                  <Skeleton key={i} className="h-28 rounded-lg" />
                ))}
              </div>
            ) : error ? (
              <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
            ) : (
              <Tabs defaultValue="open">
                <TabsList>
                  <TabsTrigger value="open">Live ({open.length})</TabsTrigger>
                  <TabsTrigger value="closed">Settled ({closed.length})</TabsTrigger>
                </TabsList>
                <TabsContent value="open" className="space-y-3">
                  {open.length === 0 ? (
                    <EmptyState title="No live events" description="Create one with the form." />
                  ) : (
                    open.map((event) => <AdminEventRow key={event.id} event={event} />)
                  )}
                </TabsContent>
                <TabsContent value="closed" className="space-y-3">
                  {closed.length === 0 ? (
                    <EmptyState title="Nothing settled yet" />
                  ) : (
                    closed.map((event) => <AdminEventRow key={event.id} event={event} />)
                  )}
                </TabsContent>
              </Tabs>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

function AdminEventRow({ event }: { event: EventSummary }) {
  return (
    <div className="space-y-3 rounded-lg border p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link
            to={`/events/${event.id}`}
            className="inline-flex items-center gap-1.5 font-medium hover:text-primary hover:underline"
          >
            {event.title}
            <ExternalLink className="size-3.5" />
          </Link>
          <p className="text-xs text-muted-foreground">
            {event.isClosed && event.closedAt ? `${event.isCancelled ? 'Cancelled' : 'Settled'} ${formatDate(event.closedAt)}` : `Created ${formatDate(event.createdAt)}`}{' '}
            · {formatMoney(event.totalPool)} · {event.betsCount} bet{event.betsCount === 1 ? '' : 's'}
          </p>
        </div>
        {!event.isClosed && (
          <div className="flex shrink-0 items-center gap-2">
            <AddOutcomeDialog event={event} />
            <ResolveEventDialog event={event} />
            <CancelEventDialog event={event} />
          </div>
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {event.outcomes.map((outcome) => (
          <Badge key={outcome.id} variant={outcome.isWinner ? 'success' : 'outline'} className="gap-1.5 py-1">
            {outcome.title}
            <span className="tabular-nums text-muted-foreground">{formatOdd(outcome.odd)}</span>
          </Badge>
        ))}
      </div>
    </div>
  )
}

function StatTile({ icon: Icon, label, value }: { icon: typeof Coins; label: string; value: string }) {
  return (
    <Card className="flex-row items-center gap-4 px-5 py-4">
      <span className="grid size-10 place-items-center rounded-lg bg-accent text-accent-foreground">
        <Icon className="size-5" />
      </span>
      <div>
        <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
        <p className="text-xl font-bold tabular-nums">{value}</p>
      </div>
    </Card>
  )
}
