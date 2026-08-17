import { Navigate, Route, Routes } from 'react-router-dom'

import { AppLayout } from '@/components/layout/AppLayout'
import { ProtectedRoute, RoleRoute } from '@/routes/ProtectedRoute'
import { dashboardPathByTipo } from '@/routes/navigation'
import { useAuth } from '@/contexts/AuthContext'

import { LoginPage } from '@/pages/Login'
import { SuperAdminDashboard } from '@/pages/Dashboard/SuperAdmin'
import { AdministradoraDashboard } from '@/pages/Dashboard/Administradora'
import { SindicoDashboard } from '@/pages/Dashboard/Sindico'
import { MoradorDashboard } from '@/pages/Dashboard/Morador'
import { ParceiroDashboard } from '@/pages/Dashboard/Parceiro'
import { MarketplacePage } from '@/pages/Marketplace'
import { ExtratoCreditosPage } from '@/pages/Creditos/Extrato'
import { PedidosPage } from '@/pages/Pedidos'

function RootRedirect() {
  const { usuario } = useAuth()
  if (!usuario) return <Navigate to="/login" replace />
  return <Navigate to={dashboardPathByTipo[usuario.tipo]} replace />
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route index element={<RootRedirect />} />

          <Route element={<RoleRoute allow={['super_admin']} />}>
            <Route path="dashboard/super-admin" element={<SuperAdminDashboard />} />
          </Route>

          <Route element={<RoleRoute allow={['administradora']} />}>
            <Route path="dashboard/administradora" element={<AdministradoraDashboard />} />
          </Route>

          <Route element={<RoleRoute allow={['sindico']} />}>
            <Route path="dashboard/sindico" element={<SindicoDashboard />} />
          </Route>

          <Route element={<RoleRoute allow={['morador']} />}>
            <Route path="dashboard/morador" element={<MoradorDashboard />} />
            <Route path="marketplace" element={<MarketplacePage />} />
          </Route>

          <Route element={<RoleRoute allow={['parceiro']} />}>
            <Route path="dashboard/parceiro" element={<ParceiroDashboard />} />
          </Route>

          <Route
            element={
              <RoleRoute allow={['sindico', 'morador', 'administradora', 'super_admin']} />
            }
          >
            <Route path="creditos/extrato" element={<ExtratoCreditosPage />} />
            <Route path="pedidos" element={<PedidosPage />} />
          </Route>

          <Route path="*" element={<RootRedirect />} />
        </Route>
      </Route>
    </Routes>
  )
}
