import type { ReactNode } from 'react'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/utils'

interface HintProps {
  /** Tooltip text. Nothing is rendered around the child when it is empty. */
  content?: ReactNode
  children: ReactNode
  side?: 'top' | 'right' | 'bottom' | 'left'
  /** Set when the wrapped control is disabled, so the hint stays reachable by keyboard. */
  disabled?: boolean
  className?: string
}

/**
 * Tooltip for buttons and other controls. The child is wrapped in a span because a disabled
 * button receives no pointer events — the span still does, so the reason it is disabled can be shown.
 */
export function Hint({ content, children, side = 'top', disabled, className }: HintProps) {
  if (!content) return <>{children}</>

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={disabled ? 0 : undefined} className={cn('inline-flex', disabled && 'cursor-not-allowed', className)}>
          {children}
        </span>
      </TooltipTrigger>
      <TooltipContent side={side}>{content}</TooltipContent>
    </Tooltip>
  )
}
