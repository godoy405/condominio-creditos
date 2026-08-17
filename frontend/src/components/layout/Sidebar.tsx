import { NavLink } from 'react-router-dom'
import { Building2, Landmark } from 'lucide-react'

import { cn } from '@/lib/utils'
import { useAuth } from '@/contexts/AuthContext'
import { navByTipo } from '@/routes/navigation'

export function Sidebar({ className }: { className?: string }) {
  const { usuario } = useAuth()
  if (!usuario) return null
  const items = navByTipo[usuario.tipo]

  return (
    <aside
      className={cn(
        'bg-sidebar text-sidebar-foreground flex h-full w-64 shrink-0 flex-col border-r border-sidebar-border',
        className,
      )}
    >
      <div className="flex h-16 items-center gap-2 px-5">
        <div className="bg-sidebar-primary text-sidebar-primary-foreground flex size-9 items-center justify-center rounded-lg">
          <Landmark className="size-5" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold">Condomínio+</p>
          <p className="text-sidebar-foreground/60 text-xs">Créditos &amp; Benefícios</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {items.map((item) => (
          <NavLink
            key={item.href}
            to={item.href}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'bg-sidebar-primary text-sidebar-primary-foreground shadow-sm'
                  : 'text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground',
              )
            }
          >
            <item.icon className="size-4 shrink-0" />
            {item.label}
          </NavLink>
        ))}
      </nav>

      <div className="border-sidebar-border text-sidebar-foreground/50 border-t px-5 py-4 text-xs">
        <div className="flex items-center gap-2">
          <Building2 className="size-3.5" />
          <span>Plataforma multi-condomínio</span>
        </div>
      </div>
    </aside>
  )
}
