import { CheckCircle2, Radio } from 'lucide-react'
import { Badge } from '@/components/ui/badge'

export function EventStatusBadge({ isClosed }: { isClosed: boolean }) {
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
