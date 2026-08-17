import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { dashboardPathByTipo } from '@/routes/navigation'
import type { UserTipo } from '@/types'

export function ProtectedRoute() {
  const { isAuthenticated } = useAuth()
  if (!isAuthenticated) return <Navigate to="/login" replace />
  return <Outlet />
}

export function RoleRoute({ allow }: { allow: UserTipo[] }) {
  const { usuario } = useAuth()
  if (!usuario) return <Navigate to="/login" replace />
  if (!allow.includes(usuario.tipo)) {
    return <Navigate to={dashboardPathByTipo[usuario.tipo]} replace />
  }
  return <Outlet />
}
