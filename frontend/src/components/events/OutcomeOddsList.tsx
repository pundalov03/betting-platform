import { Crown } from 'lucide-react'
import type { Outcome } from '@/api/types'
import { formatMoney, formatOdd, formatPercent } from '@/lib/format'
import { cn } from '@/lib/utils'

interface OutcomeOddsListProps {
  outcomes: Outcome[]
  totalPool: number
  isClosed: boolean
  compact?: boolean
}

/** Outcomes with their share of the pool rendered as a bar and the live pari-mutuel odd. */
export function OutcomeOddsList({ outcomes, totalPool, isClosed, compact }: OutcomeOddsListProps) {
  return (
    <ul className={cn('space-y-2', compact && 'space-y-1.5')}>
      {outcomes.map((outcome) => {
        const share = totalPool > 0 ? (outcome.totalAmount / totalPool) * 100 : 0
        const dimmed = isClosed && !outcome.isWinner

        return (
          <li
            key={outcome.id}
            className={cn(
              'relative overflow-hidden rounded-lg border bg-background',
              outcome.isWinner && 'border-primary/60 ring-1 ring-primary/30',
              dimmed && 'opacity-60',
            )}
          >
            <div
              className={cn(
                'absolute inset-y-0 left-0 bg-primary/10 transition-[width] duration-700 ease-out',
                outcome.isWinner && 'bg-primary/20',
              )}
              style={{ width: `${share}%` }}
              aria-hidden
            />
            <div className={cn('relative flex items-center gap-3 px-3', compact ? 'py-1.5' : 'py-2.5')}>
              <span className="flex min-w-0 flex-1 items-center gap-1.5 truncate text-sm font-medium">
                {outcome.isWinner && <Crown className="size-4 shrink-0 text-primary" />}
                <span className="truncate">{outcome.title}</span>
              </span>
              {!compact && (
                <span className="hidden text-xs tabular-nums text-muted-foreground sm:inline">
                  {formatMoney(outcome.totalAmount)} · {formatPercent(outcome.totalAmount, totalPool)}
                </span>
              )}
              <span className="min-w-14 rounded-md bg-card px-2 py-0.5 text-right text-sm font-semibold tabular-nums shadow-xs">
                {formatOdd(outcome.odd)}
              </span>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
