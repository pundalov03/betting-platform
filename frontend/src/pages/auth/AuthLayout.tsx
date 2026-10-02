import type { ReactNode } from 'react'
import { BarChart3, Coins, ShieldCheck } from 'lucide-react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

const highlights = [
  { icon: Coins, text: 'Start with 10.00 BYN on the house' },
  { icon: BarChart3, text: 'Live odds driven by the crowd, locked when you bet' },
  { icon: ShieldCheck, text: 'One bet per event — make it count' },
]

export function AuthLayout({
  title,
  description,
  children,
  footer,
}: {
  title: string
  description: string
  children: ReactNode
  footer: ReactNode
}) {
  return (
    <div className="mx-auto grid max-w-5xl items-center gap-10 py-6 lg:grid-cols-2">
      <div className="hidden space-y-6 lg:block">
        <h2 className="text-4xl font-bold leading-tight tracking-tight">
          Predict the outcome.
          <br />
          <span className="text-primary">Lock in the odds.</span>
        </h2>
        <p className="max-w-md text-muted-foreground">
          Bet on sports, pop culture and everyday life. Odds aren&apos;t set by a bookmaker — they move with every
          stake placed.
        </p>
        <ul className="space-y-3">
          {highlights.map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 text-sm">
              <span className="grid size-8 place-items-center rounded-lg bg-accent text-accent-foreground">
                <Icon className="size-4" />
              </span>
              {text}
            </li>
          ))}
        </ul>
      </div>

      <Card className="mx-auto w-full max-w-md shadow-lg">
        <CardHeader className="gap-2">
          <CardTitle className="text-2xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {children}
          <div className="text-center text-sm text-muted-foreground">{footer}</div>
        </CardContent>
      </Card>
    </div>
  )
}
