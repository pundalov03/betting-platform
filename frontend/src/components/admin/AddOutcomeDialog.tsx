import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, Plus } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/api/client'
import { eventsApi } from '@/api/endpoints'
import { queryKeys } from '@/api/queries'
import type { EventSummary } from '@/api/types'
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
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export function AddOutcomeDialog({ event }: { event: EventSummary }) {
  const queryClient = useQueryClient()
  const [open, setOpen] = useState(false)
  const [title, setTitle] = useState('')

  const addOutcome = useMutation({
    mutationFn: (value: string) => eventsApi.addOutcome(event.id, value),
    onSuccess: () => {
      toast.success(`Outcome “${title.trim()}” added`)
      setTitle('')
      setOpen(false)
      void queryClient.invalidateQueries({ queryKey: queryKeys.events })
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (title.trim()) addOutcome.mutate(title.trim())
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline">
          <Plus /> Outcome
        </Button>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit} className="grid gap-4">
          <DialogHeader>
            <DialogTitle>Add outcome</DialogTitle>
            <DialogDescription>New option for “{event.title}”.</DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <Label htmlFor={`outcome-${event.id}`}>Title</Label>
            <Input
              id={`outcome-${event.id}`}
              autoFocus
              required
              maxLength={200}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={!title.trim() || addOutcome.isPending}>
              {addOutcome.isPending && <Loader2 className="animate-spin" />}
              Add
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
