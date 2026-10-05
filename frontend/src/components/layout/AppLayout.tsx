import { NavLink, Outlet, useNavigate } from 'react-router'
import {
  LayoutDashboard,
  ListChecks,
  LogOut,
  Moon,
  Sun,
  Trophy,
  UserRound,
  Wallet,
  Zap,
} from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/auth/auth-context'
import { Hint } from '@/components/common/Hint'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { useTheme } from '@/hooks/use-theme'
import { formatMoney } from '@/lib/format'
import { cn } from '@/lib/utils'
import { Logo } from './Logo'

interface NavItem {
  to: string
  label: string
  icon: typeof Zap
  end?: boolean
}

function useNavItems(): NavItem[] {
  const { isAuthenticated, isAdmin } = useAuth()
  const items: NavItem[] = [
    { to: '/', label: 'Events', icon: Zap, end: true },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
  ]
  if (isAuthenticated && !isAdmin) items.push({ to: '/my-bets', label: 'My bets', icon: ListChecks })
  if (isAdmin) items.push({ to: '/admin', label: 'Admin', icon: LayoutDashboard })
  return items
}

function NavItems({ className }: { className?: string }) {
  const items = useNavItems()
  return (
    <nav className={cn('flex items-center gap-1', className)}>
      {items.map(({ to, label, icon: Icon, end }) => (
        <NavLink
          key={to}
          to={to}
          end={end}
          className={({ isActive }) =>
            cn(
              'inline-flex items-center gap-2 rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
              isActive && 'bg-secondary text-foreground',
            )
          }
        >
          <Icon className="size-4" />
          {label}
        </NavLink>
      ))}
    </nav>
  )
}

function UserMenu() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  if (!user) {
    return (
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => navigate('/login')}>
          Sign in
        </Button>
        <Hint content="Create an account and get a 10.00 BYN starting balance" side="bottom">
          <Button size="sm" onClick={() => navigate('/register')}>
            Get 10 BYN
          </Button>
        </Hint>
      </div>
    )
  }

  // Admins can't bet, so a balance would only be noise for them.
  const showBalance = user.role !== 'Admin'

  return (
    <div className="flex items-center gap-2">
      {showBalance && (
        <Hint content="Your current balance" side="bottom">
          <div className="hidden items-center gap-2 rounded-full border bg-card px-3 py-1 text-sm font-semibold tabular-nums shadow-xs sm:flex">
            <Wallet className="size-4 text-primary" />
            {formatMoney(user.balance)}
          </div>
        </Hint>
      )}
      <DropdownMenu>
        <Hint content="Account" side="bottom">
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="icon" className="rounded-full" aria-label="Account menu">
              <UserRound />
            </Button>
          </DropdownMenuTrigger>
        </Hint>
        <DropdownMenuContent align="end">
          <DropdownMenuLabel>
            <div className="font-semibold">{user.username}</div>
            <div className="text-xs font-normal text-muted-foreground">{user.email}</div>
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {showBalance && (
            <DropdownMenuItem disabled className="sm:hidden">
              <Wallet /> {formatMoney(user.balance)}
            </DropdownMenuItem>
          )}
          {user.role === 'Admin' ? (
            <DropdownMenuItem onSelect={() => navigate('/admin')}>
              <LayoutDashboard /> Admin dashboard
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={() => navigate('/my-bets')}>
              <ListChecks /> My bets
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => {
              logout()
              toast.success('Signed out')
              navigate('/')
            }}
          >
            <LogOut /> Sign out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}

export function AppLayout() {
  const { theme, toggle } = useTheme()

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4">
          <Logo />
          <NavItems className="hidden md:flex" />
          <div className="ml-auto flex items-center gap-2">
            <Hint content={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} side="bottom">
              <Button variant="ghost" size="icon" onClick={toggle} aria-label="Toggle theme">
                {theme === 'dark' ? <Sun /> : <Moon />}
              </Button>
            </Hint>
            <UserMenu />
          </div>
        </div>
        <NavItems className="overflow-x-auto px-3 pb-2 md:hidden" />
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>

      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        Crowd-driven odds · Play responsibly · Virtual currency only
      </footer>
    </div>
  )
}
