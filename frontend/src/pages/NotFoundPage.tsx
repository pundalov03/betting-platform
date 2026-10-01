import { Link } from 'react-router'
import { Button } from '@/components/ui/button'

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-4 py-24 text-center">
      <p className="text-7xl font-bold tracking-tight text-primary">404</p>
      <h1 className="text-xl font-semibold">This page is off the board</h1>
      <p className="text-muted-foreground">The page you are looking for does not exist or has been moved.</p>
      <Button asChild>
        <Link to="/">Back to events</Link>
      </Button>
    </div>
  )
}
