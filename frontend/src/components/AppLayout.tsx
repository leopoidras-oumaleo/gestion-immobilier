import { NavLink, Outlet, useNavigate } from 'react-router'
import { useQueryClient } from '@tanstack/react-query'
import { LogOut } from 'lucide-react'
import { api } from '../lib/api'
import { cn } from '../lib/cn'

const tab = ({ isActive }: { isActive: boolean }) =>
  cn('px-4 h-9 inline-flex items-center rounded-full text-sm font-medium transition-colors',
    isActive ? 'bg-fg text-bg' : 'text-muted hover:text-fg')

export function AppLayout() {
  const navigate = useNavigate()
  const queryClient = useQueryClient()

  async function logout() {
    await api.post('/api/auth/logout')
    queryClient.clear()
    navigate('/login')
  }

  return (
    <div className="mx-auto max-w-3xl px-4 sm:px-6 pb-16">
      <header className="flex items-center justify-between py-5">
        <span className="font-semibold tracking-tight">ImmoTracker</span>
        <nav className="flex gap-1 bg-card rounded-full p-1 border border-line/60">
          <NavLink to="/" end className={tab}>Accueil</NavLink>
          <NavLink to="/biens" className={tab}>Mes biens</NavLink>
        </nav>
        <button onClick={logout} aria-label="Se déconnecter" className="text-muted hover:text-fg p-2 cursor-pointer">
          <LogOut size={18} />
        </button>
      </header>
      <Outlet />
    </div>
  )
}
