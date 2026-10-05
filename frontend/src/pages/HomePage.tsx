import { useState } from 'react'
import { Link } from 'react-router'
import { LayoutDashboard, Search } from 'lucide-react'
import { getErrorMessage } from '@/api/client'
import { useEvents } from '@/api/queries'
import type { EventStatusFilter } from '@/api/types'
import { useAuth } from '@/auth/auth-context'
import { EmptyState, ErrorState } from '@/components/common/states'
import { EventCard } from '@/components/events/EventCard'
import { PopularEvents } from '@/components/events/PopularEvents'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

const FILTERS: { value: EventStatusFilter; label: string }[] = [
  { value: 'Open', label: 'Live' },
  { value: 'Closed', label: 'Settled' },
  { value: 'All', label: 'All' },
]

export default function HomePage() {
  const { user, isAdmin } = useAuth()
  const [status, setStatus] = useState<EventStatusFilter>('Open')
  const [search, setSearch] = useState('')
  const { data, isPending, error, refetch } = useEvents(status)

  const term = search.trim().toLowerCase()
  const events = (data ?? []).filter(
    (e) => !term || e.title.toLowerCase().includes(term) || e.description.toLowerCase().includes(term),
  )

  return (
    <div className="space-y-10">
      <section className="relative overflow-hidden rounded-2xl border bg-gradient-to-br from-accent via-card to-card px-6 py-10 sm:px-10">
        <div className="relative z-10 max-w-2xl space-y-4">
          {isAdmin ? (
            <>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Welcome back, {user?.username}</h1>
              <p className="text-muted-foreground">
                Keep the board running: publish new events, settle the ones whose result is known and cancel
                anything that can&apos;t be decided — stakes on cancelled events are refunded automatically.
              </p>
              <Button asChild size="lg">
                <Link to="/admin">
                  <LayoutDashboard /> Open admin dashboard
                </Link>
              </Button>
            </>
          ) : (
            <>
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                {user ? `Hey ${user.username}, ready to call it?` : 'Bet on anything. The crowd sets the odds.'}
              </h1>
              <p className="text-muted-foreground">
                Odds are set by the crowd: the less money is on an outcome, the higher its odd. Place a bet and
                the current odd is locked in — win, and you get your stake times that odd.
              </p>
            </>
          )}
          {!user && (
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link to="/register">Claim 10 BYN and start</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/login">I have an account</Link>
              </Button>
            </div>
          )}
        </div>
        <div
          className="pointer-events-none absolute -right-20 -top-20 size-80 rounded-full bg-primary/15 blur-3xl"
          aria-hidden
        />
      </section>

      <PopularEvents />

      <section className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold tracking-tight">Events</h2>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search events…"
                className="pl-9 sm:w-64"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <Tabs value={status} onValueChange={(v) => setStatus(v as EventStatusFilter)}>
              <TabsList>
                {FILTERS.map((f) => (
                  <TabsTrigger key={f.value} value={f.value}>
                    {f.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
        </div>

        {isPending ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-72 rounded-xl" />
            ))}
          </div>
        ) : error ? (
          <ErrorState message={getErrorMessage(error)} onRetry={() => void refetch()} />
        ) : events.length === 0 ? (
          <EmptyState
            title={term ? 'Nothing matches your search' : 'No events here yet'}
            description={term ? 'Try a different keyword.' : 'Check back soon — new events are added regularly.'}
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {events.map((event) => (
              <EventCard key={event.id} event={event} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
