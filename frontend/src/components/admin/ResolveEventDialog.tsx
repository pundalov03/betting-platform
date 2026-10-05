import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Gavel, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/api/client'
import { eventsApi } from '@/api/endpoints'
import { queryKeys } from '@/api/queries'
import type { EventResolution, EventSummary } from '@/api/types'
import { Hint } from '@/components/common/Hint'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { formatMoney, formatOdd } from '@/lib/format'
import { cn } from '@/lib/utils'

function describeResolution(result: EventResolution) {
  if (result.winnersCount === 0) {
    return result.totalPool > 0
      ? `Nobody backed the winner — no payouts.`
      : 'Event closed. There were no bets to settle.'
  }
  return `${formatMoney(result.totalPaidOut)} paid to ${result.winnersCount} winner${
    result.winnersCount === 1 ? '' : 's'
  }.`
}

export function ResolveEventDialog({ event }: { event: EventSummary }) {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [winnerId, setWinnerId] = useState<number | null>(null)

  const resolve = useMutation({
    mutationFn: (outcomeId: number) => eventsApi.resolve(event.id, outcomeId),
    onSuccess: (result) => {
      toast.success(`“${event.title}” settled`, { description: describeResolution(result) })
      setOpen(false)
      void queryClient.invalidateQueries({ queryKey: queryKeys.events })
      void queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const selected = event.outcomes.find((o) => o.id === winnerId)

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value)
        if (!value) setWinnerId(null)
      }}
    >
      <Hint content="Choose the winning outcome and pay out the winning bets">
        <DialogTrigger asChild>
          <Button size="sm">
            <Gavel /> Resolve
          </Button>
        </DialogTrigger>
      </Hint>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Resolve event</DialogTitle>
          <DialogDescription>
            Choose the winning outcome. The event will be closed and every winning bet paid its stake × locked
            odd. This cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2">
          {event.outcomes.map((outcome) => (
            <button
              key={outcome.id}
              type="button"
              onClick={() => setWinnerId(outcome.id)}
              className={cn(
                'flex w-full cursor-pointer items-center justify-between rounded-lg border px-4 py-3 text-left text-sm transition-colors hover:border-primary/40 hover:bg-secondary',
                winnerId === outcome.id && 'border-primary bg-accent hover:bg-accent',
              )}
            >
              <span>
                <span className="block font-medium">{outcome.title}</span>
                <span className="text-xs text-muted-foreground">
                  {outcome.betsCount} bet{outcome.betsCount === 1 ? '' : 's'} · {formatMoney(outcome.totalAmount)}
                </span>
              </span>
              <span className="font-semibold tabular-nums">{formatOdd(outcome.odd)}</span>
            </button>
          ))}
        </div>

        {selected && (
          <p className="rounded-lg bg-muted px-4 py-3 text-sm">
            {selected.totalAmount > 0 ? (
              <>
                {selected.betsCount} winning bet{selected.betsCount === 1 ? '' : 's'} ({formatMoney(selected.totalAmount)} staked) will
                be paid stake × the odd locked when each bet was placed.
              </>
            ) : event.totalPool > 0 ? (
              <>Nobody bet on this outcome, so there will be no payouts.</>
            ) : (
              <>There are no bets on this event yet.</>
            )}
          </p>
        )}

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Hint content={!selected ? 'Choose the winning outcome first' : undefined} disabled={!selected}>
            <Button disabled={!selected || resolve.isPending} onClick={() => selected && resolve.mutate(selected.id)}>
              {resolve.isPending && <Loader2 className="animate-spin" />}
              Confirm result
            </Button>
          </Hint>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
