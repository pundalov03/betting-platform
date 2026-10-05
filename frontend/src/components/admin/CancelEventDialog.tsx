import { useState } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Ban, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/api/client'
import { eventsApi } from '@/api/endpoints'
import { queryKeys } from '@/api/queries'
import type { EventSummary } from '@/api/types'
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
import { formatMoney } from '@/lib/format'

export function CancelEventDialog({ event }: { event: EventSummary }) {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)

  const cancel = useMutation({
    mutationFn: () => eventsApi.cancel(event.id),
    onSuccess: (result) => {
      toast.success(`“${event.title}” cancelled`, {
        description:
          result.refundedBets > 0
            ? `${formatMoney(result.totalRefunded)} refunded across ${result.refundedBets} bet${
                result.refundedBets === 1 ? '' : 's'
              }.`
            : 'There were no bets to refund.',
      })
      setOpen(false)
      void queryClient.invalidateQueries({ queryKey: queryKeys.events })
      void queryClient.invalidateQueries({ queryKey: ['stats'] })
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Hint
        content={
          event.betsCount > 0
            ? `Close without a winner and refund all ${event.betsCount} bet${event.betsCount === 1 ? '' : 's'}`
            : 'Close without a winner (no bets to refund)'
        }
      >
        <DialogTrigger asChild>
          <Button
            size="sm"
            variant="outline"
            className="text-destructive hover:border-destructive/50 hover:bg-destructive/10 hover:text-destructive"
          >
            <Ban /> Cancel
          </Button>
        </DialogTrigger>
      </Hint>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Cancel event?</DialogTitle>
          <DialogDescription>
            “{event.title}” will be closed without a winner. This cannot be undone.
          </DialogDescription>
        </DialogHeader>

        <p className="rounded-lg bg-muted px-4 py-3 text-sm">
          {event.betsCount > 0 ? (
            <>
              All {event.betsCount} bet{event.betsCount === 1 ? '' : 's'} will be refunded —{' '}
              <strong>{formatMoney(event.totalPool)}</strong> goes back to the players&apos; balances.
            </>
          ) : (
            <>Nobody has bet on this event yet, so there is nothing to refund.</>
          )}
        </p>

        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Keep event
          </Button>
          <Button variant="destructive" disabled={cancel.isPending} onClick={() => cancel.mutate()}>
            {cancel.isPending && <Loader2 className="animate-spin" />}
            Cancel event
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
