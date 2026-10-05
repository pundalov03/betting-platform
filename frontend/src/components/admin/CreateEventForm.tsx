import { useState, type FormEvent } from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, Plus, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/api/client'
import { eventsApi } from '@/api/endpoints'
import { queryKeys } from '@/api/queries'
import { Hint } from '@/components/common/Hint'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'

const MAX_OUTCOMES = 20
const EMPTY_FORM = { title: '', description: '', outcomes: ['', ''] }

export function CreateEventForm() {
  const queryClient = useQueryClient()
  const [form, setForm] = useState(EMPTY_FORM)

  const createEvent = useMutation({
    mutationFn: eventsApi.create,
    onSuccess: (event) => {
      toast.success(`Event “${event.title}” created`)
      setForm(EMPTY_FORM)
      void queryClient.invalidateQueries({ queryKey: queryKeys.events })
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  const filledOutcomes = form.outcomes.map((o) => o.trim()).filter(Boolean)
  const hasDuplicates = new Set(filledOutcomes.map((o) => o.toLowerCase())).size !== filledOutcomes.length

  const publishBlockedReason =
    form.title.trim().length < 3
      ? 'Enter a title of at least 3 characters'
      : filledOutcomes.length < 2
        ? 'Fill in at least two outcomes'
        : hasDuplicates
          ? 'Outcomes must be unique'
          : null

  function updateOutcome(index: number, value: string) {
    setForm((f) => ({ ...f, outcomes: f.outcomes.map((o, i) => (i === index ? value : o)) }))
  }

  function removeOutcome(index: number) {
    setForm((f) => ({ ...f, outcomes: f.outcomes.filter((_, i) => i !== index) }))
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    if (filledOutcomes.length < 2) {
      toast.error('Add at least two outcomes.')
      return
    }
    if (hasDuplicates) {
      toast.error('Outcomes must be unique.')
      return
    }
    createEvent.mutate({
      title: form.title.trim(),
      description: form.description.trim(),
      outcomes: filledOutcomes,
    })
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Create event</CardTitle>
        <CardDescription>Define the question and every possible outcome.</CardDescription>
      </CardHeader>
      <CardContent>
        <form className="space-y-4" onSubmit={handleSubmit}>
          <div className="space-y-2">
            <Label htmlFor="event-title">Title</Label>
            <Input
              id="event-title"
              required
              minLength={3}
              maxLength={200}
              placeholder="Who will win the match?"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="event-description">Description</Label>
            <Textarea
              id="event-description"
              maxLength={4000}
              placeholder="Resolution rules, sources, deadlines…"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>Outcomes</Label>
              <span className="text-xs text-muted-foreground">
                {filledOutcomes.length}/{MAX_OUTCOMES}
              </span>
            </div>
            <div className="space-y-2">
              {form.outcomes.map((outcome, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    placeholder={`Outcome ${index + 1}`}
                    maxLength={200}
                    value={outcome}
                    onChange={(e) => updateOutcome(index, e.target.value)}
                  />
                  <Hint
                    content={
                      form.outcomes.length <= 2 ? 'An event needs at least two outcomes' : 'Remove this outcome'
                    }
                    disabled={form.outcomes.length <= 2}
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label="Remove outcome"
                      disabled={form.outcomes.length <= 2}
                      onClick={() => removeOutcome(index)}
                    >
                      <Trash2 />
                    </Button>
                  </Hint>
                </div>
              ))}
            </div>
            {hasDuplicates && <p className="text-sm text-destructive">Outcomes must be unique.</p>}
            <Hint
              content={
                form.outcomes.length >= MAX_OUTCOMES
                  ? `An event can have at most ${MAX_OUTCOMES} outcomes`
                  : 'Add another possible outcome'
              }
              disabled={form.outcomes.length >= MAX_OUTCOMES}
            >
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={form.outcomes.length >= MAX_OUTCOMES}
                onClick={() => setForm((f) => ({ ...f, outcomes: [...f.outcomes, ''] }))}
              >
                <Plus /> Add outcome
              </Button>
            </Hint>
          </div>

          <Hint
            content={publishBlockedReason ?? 'Publish the event so players can start betting'}
            disabled={!!publishBlockedReason}
            className="w-full"
          >
            <Button type="submit" className="w-full" disabled={createEvent.isPending || !!publishBlockedReason}>
              {createEvent.isPending && <Loader2 className="animate-spin" />}
              Publish event
            </Button>
          </Hint>
        </form>
      </CardContent>
    </Card>
  )
}
