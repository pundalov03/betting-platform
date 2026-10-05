import { useState, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Ban, CheckCircle2, Info, Loader2, Lock, Trophy, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/api/client'
import { betsApi } from '@/api/endpoints'
import { queryKeys } from '@/api/queries'
import type { EventDetails } from '@/api/types'
import { useAuth } from '@/auth/auth-context'
import { Hint } from '@/components/common/Hint'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { formatMoney, formatOdd } from '@/lib/format'
import { cn } from '@/lib/utils'

const QUICK_AMOUNTS = [1, 2, 5]

export function BetPanel({ event }: { event: EventDetails }) {
  const { user } = useAuth()

  return (
    <Card>
      <CardHeader>
        <CardTitle>{event.isCancelled ? 'Cancelled' : event.isClosed ? 'Result' : event.myBet ? 'Your bet' : 'Place your bet'}</CardTitle>
        <CardDescription>
          {event.isCancelled
            ? 'This event was cancelled and all bets were refunded.'
            : event.isClosed
              ? 'This event has been settled.'
            : 'Your odd is locked in the moment you place the bet.'}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {event.isCancelled ? (
          <CancelledSummary event={event} />
        ) : event.isClosed ? (
          <SettledSummary event={event} />
        ) : event.myBet ? (
          <ActiveBet event={event} />
        ) : !user ? (
          <Notice icon={<Lock className="size-4" />}>
            <Link to="/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>{' '}
            or{' '}
            <Link to="/register" className="font-medium text-primary hover:underline">
              create an account
            </Link>{' '}
            to place a bet.
          </Notice>
        ) : user.role === 'Admin' ? (
          <Notice icon={<Info className="size-4" />}>
            Administrators manage and settle events, so they can&apos;t bet on them.
          </Notice>
        ) : (
          <BetForm event={event} balance={user.balance} />
        )}
      </CardContent>
    </Card>
  )
}

function BetForm({ event, balance }: { event: EventDetails; balance: number }) {
  const queryClient = useQueryClient()
  const { setBalance } = useAuth()
  const [outcomeId, setOutcomeId] = useState<number | null>(null)
  const [amount, setAmount] = useState('')

  const stake = Number.parseFloat(amount)
  const validStake = Number.isFinite(stake) && stake > 0
  const selected = event.outcomes.find((o) => o.id === outcomeId)
  const odd = selected?.odd ?? null
  const exceedsBalance = validStake && stake > balance

  const blockedReason = !selected
    ? 'Pick an outcome first'
    : !validStake
      ? 'Enter a stake greater than 0'
      : exceedsBalance
        ? `The stake exceeds your balance of ${formatMoney(balance)}`
        : null

  const placeBet = useMutation({
    mutationFn: betsApi.place,
    onSuccess: (data) => {
      setBalance(data.balance)
      toast.success(`Bet placed: ${formatMoney(data.bet.amount)} on “${data.bet.outcomeTitle}”`)
      void queryClient.invalidateQueries({ queryKey: queryKeys.events })
      void queryClient.invalidateQueries({ queryKey: ['stats'] })
      void queryClient.invalidateQueries({ queryKey: queryKeys.myBets })
    },
    onError: (error) => {
      toast.error(getErrorMessage(error))
      // Most likely the odds moved; show the fresh ones so the player can decide again.
      void queryClient.invalidateQueries({ queryKey: queryKeys.event(event.id) })
    },
  })

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (!selected) {
      toast.error('Pick an outcome first.')
      return
    }
    if (!validStake) {
      toast.error('Enter a valid amount.')
      return
    }
    placeBet.mutate({
      eventId: event.id,
      outcomeId: selected.id,
      amount: Math.round(stake * 100) / 100,
      expectedOdd: selected.odd,
    })
  }

  return (
    <form className="space-y-5" onSubmit={handleSubmit}>
      <fieldset className="space-y-2">
        <legend className="mb-2 text-sm font-medium">Outcome</legend>
        {event.outcomes.map((outcome) => (
          <label
            key={outcome.id}
            className={cn(
              'flex cursor-pointer items-center justify-between gap-3 rounded-lg border px-3 py-2.5 text-sm transition-colors hover:border-primary/40 hover:bg-secondary',
              outcomeId === outcome.id && 'border-primary bg-accent hover:bg-accent',
            )}
          >
            <span className="flex items-center gap-2.5">
              <input
                type="radio"
                name="outcome"
                value={outcome.id}
                aria-label={outcome.title}
                className="size-4 accent-[var(--primary)]"
                checked={outcomeId === outcome.id}
                onChange={() => setOutcomeId(outcome.id)}
              />
              <span className="font-medium">{outcome.title}</span>
            </span>
            <span className="font-semibold tabular-nums">{formatOdd(outcome.odd)}</span>
          </label>
        ))}
      </fieldset>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label htmlFor="amount">Stake (BYN)</Label>
          <span className="text-xs text-muted-foreground">Balance: {formatMoney(balance)}</span>
        </div>
        <Input
          id="amount"
          type="number"
          inputMode="decimal"
          min="0.01"
          step="0.01"
          placeholder="0.00"
          value={amount}
          aria-invalid={exceedsBalance}
          onChange={(e) => setAmount(e.target.value)}
        />
        <div className="flex gap-2">
          {QUICK_AMOUNTS.map((value) => {
            const tooMuch = value > balance
            return (
              <Hint
                key={value}
                content={tooMuch ? `Not enough balance — you have ${formatMoney(balance)}` : `Stake ${formatMoney(value)}`}
                disabled={tooMuch}
                className="flex-1"
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="w-full"
                  disabled={tooMuch}
                  onClick={() => setAmount(value.toFixed(2))}
                >
                  {value}
                </Button>
              </Hint>
            )
          })}
          <Hint
            content={balance > 0 ? `Stake your whole balance (${formatMoney(balance)})` : 'Your balance is empty'}
            disabled={balance <= 0}
            className="flex-1"
          >
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="w-full"
              disabled={balance <= 0}
              onClick={() => setAmount(balance.toFixed(2))}
            >
              Max
            </Button>
          </Hint>
        </div>
        {exceedsBalance && <p className="text-sm text-destructive">The stake exceeds your balance.</p>}
      </div>

      <div className="space-y-1.5 rounded-lg bg-muted px-4 py-3 text-sm">
        <div className="flex justify-between text-muted-foreground">
          <span>Your odd (locked when you bet)</span>
          <span className="font-medium tabular-nums text-foreground">{odd ? formatOdd(odd) : '—'}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-muted-foreground">Potential payout</span>
          <span className="font-semibold tabular-nums text-primary">
            {odd && validStake ? formatMoney(stake * odd) : '—'}
          </span>
        </div>
      </div>

      <Hint content={blockedReason ?? 'Your odd is locked the moment you place the bet'} disabled={!!blockedReason} className="w-full">
        <Button type="submit" size="lg" className="w-full" disabled={placeBet.isPending || !!blockedReason}>
          {placeBet.isPending && <Loader2 className="animate-spin" />}
          Place bet
        </Button>
      </Hint>
      <p className="text-center text-xs text-muted-foreground">Only one bet per event is allowed.</p>
    </form>
  )
}

function ActiveBet({ event }: { event: EventDetails }) {
  const bet = event.myBet!
  const outcome = event.outcomes.find((o) => o.id === bet.outcomeId)
  const currentOdd = outcome?.odd ?? 1
  const payout = Math.round(bet.amount * bet.odd * 100) / 100

  return (
    <div className="space-y-4">
      <div className="rounded-lg border border-primary/40 bg-accent px-4 py-3">
        <p className="text-xs uppercase tracking-wide text-accent-foreground/80">You backed</p>
        <p className="text-lg font-semibold">{bet.outcomeTitle}</p>
      </div>
      <dl className="grid grid-cols-2 gap-3 text-sm">
        <Stat label="Stake" value={formatMoney(bet.amount)} />
        <Stat label="Your locked odd" value={formatOdd(bet.odd)} />
        <Stat label="Payout if it wins" value={formatMoney(payout)} highlight className="col-span-2" />
      </dl>
      <p className="text-xs text-muted-foreground">
        Your payout is fixed. The odd for new bets on this outcome is now {formatOdd(currentOdd)}.
      </p>
    </div>
  )
}

function CancelledSummary({ event }: { event: EventDetails }) {
  const bet = event.myBet

  return (
    <Notice icon={<Ban className="size-4 text-destructive" />}>
      {bet ? (
        <>
          Your {formatMoney(bet.amount)} stake on “{bet.outcomeTitle}” was returned to your balance.
        </>
      ) : (
        <>No result will be declared for this event.</>
      )}
    </Notice>
  )
}

function SettledSummary({ event }: { event: EventDetails }) {
  const winner = event.outcomes.find((o) => o.id === event.winningOutcomeId)
  const bet = event.myBet

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 rounded-lg border border-primary/40 bg-accent px-4 py-3">
        <Trophy className="size-5 text-primary" />
        <div>
          <p className="text-xs uppercase tracking-wide text-accent-foreground/80">Winning outcome</p>
          <p className="font-semibold">{winner?.title ?? '—'}</p>
        </div>
              </div>

      {bet &&
        (bet.outcomeId === event.winningOutcomeId ? (
          <Notice icon={<CheckCircle2 className="size-4 text-primary" />}>
            You won <strong>{formatMoney(bet.payout ?? 0)}</strong>: {formatMoney(bet.amount)} × {formatOdd(bet.odd)} on “
            {bet.outcomeTitle}”.
          </Notice>
        ) : (
          <Notice icon={<XCircle className="size-4 text-destructive" />}>
            Your {formatMoney(bet.amount)} bet on “{bet.outcomeTitle}” didn&apos;t win this time.
          </Notice>
        ))}
    </div>
  )
}

function Stat({
  label,
  value,
  highlight,
  className,
}: {
  label: string
  value: string
  highlight?: boolean
  className?: string
}) {
  return (
    <div className={cn('rounded-lg bg-muted px-3 py-2', className)}>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className={cn('font-semibold tabular-nums', highlight && 'text-lg text-primary')}>{value}</dd>
    </div>
  )
}

function Notice({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <div className="flex gap-3 rounded-lg border bg-muted/50 px-4 py-3 text-sm">
      <span className="mt-0.5 shrink-0">{icon}</span>
      <p>{children}</p>
    </div>
  )
}
