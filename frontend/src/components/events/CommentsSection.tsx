import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Loader2, MessageSquare, Send } from 'lucide-react'
import { toast } from 'sonner'
import { getErrorMessage } from '@/api/client'
import { eventsApi } from '@/api/endpoints'
import { queryKeys } from '@/api/queries'
import type { Comment, EventDetails } from '@/api/types'
import { useAuth } from '@/auth/auth-context'
import { Hint } from '@/components/common/Hint'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Textarea } from '@/components/ui/textarea'
import { timeAgo } from '@/lib/format'

const MAX_LENGTH = 1000

export function CommentsSection({ eventId, comments }: { eventId: number; comments: Comment[] }) {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const [text, setText] = useState('')

  const addComment = useMutation({
    mutationFn: (value: string) => eventsApi.addComment(eventId, value),
    onSuccess: (comment) => {
      setText('')
      queryClient.setQueryData<EventDetails>(queryKeys.event(eventId), (current) =>
        current ? { ...current, comments: [comment, ...current.comments] } : current,
      )
      toast.success('Comment posted')
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const value = text.trim()
    if (value) addComment.mutate(value)
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageSquare className="size-4" />
          Discussion
          <span className="text-sm font-normal text-muted-foreground">({comments.length})</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {user ? (
          <form onSubmit={handleSubmit} className="space-y-2">
            <Textarea
              placeholder="Share your prediction or reasoning…"
              maxLength={MAX_LENGTH}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) handleSubmit(e)
              }}
            />
            <div className="flex items-center justify-between">
              <span className="text-xs text-muted-foreground">
                {text.length}/{MAX_LENGTH}
              </span>
              <Hint
                content={!text.trim() ? 'Write something first' : 'Post comment (Ctrl+Enter)'}
                disabled={!text.trim()}
              >
                <Button type="submit" size="sm" disabled={!text.trim() || addComment.isPending}>
                  {addComment.isPending ? <Loader2 className="animate-spin" /> : <Send />}
                  Post
                </Button>
              </Hint>
            </div>
          </form>
        ) : (
          <p className="text-sm text-muted-foreground">
            <Link to="/login" className="font-medium text-primary hover:underline">
              Sign in
            </Link>{' '}
            to join the discussion.
          </p>
        )}

        {comments.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">No comments yet.</p>
        ) : (
          <ul className="space-y-4">
            {comments.map((comment) => (
              <li key={comment.id} className="flex gap-3">
                <Avatar name={comment.username} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-sm font-semibold">{comment.username}</span>
                    <span className="text-xs text-muted-foreground">{timeAgo(comment.createdAt)}</span>
                  </div>
                  <p className="whitespace-pre-wrap break-words text-sm">{comment.text}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  )
}

export function Avatar({ name }: { name: string }) {
  const hue = [...name].reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % 360
  return (
    <span
      className="grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold uppercase text-white"
      style={{ backgroundColor: `oklch(0.62 0.13 ${hue})` }}
      aria-hidden
    >
      {name.slice(0, 2)}
    </span>
  )
}
