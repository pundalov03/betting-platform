import { Ban, CheckCircle2, Radio } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export function EventStatusBadge({ isClosed, isCancelled }: { isClosed: boolean; isCancelled: boolean }) {
  if (isCancelled) {
    return (
      <Badge variant="destructive">
        <Ban /> Cancelled
      </Badge>
    )
  }

  return isClosed ? (
    <Badge variant="secondary">
      <CheckCircle2 /> Settled
    </Badge>
  ) : (
    <Badge variant="success">
      <Radio className="animate-pulse" /> Live
    </Badge>
  )
}
