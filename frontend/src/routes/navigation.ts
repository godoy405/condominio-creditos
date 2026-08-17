import type { UserTipo } from '@/types'
import {
  LayoutDashboard,
  Building2,
  Users,
  ShoppingBag,
  Package,
  Wrench,
  Wallet,
  Receipt,
  BarChart3,
  Megaphone,
  Handshake,
  type LucideIcon,
} from 'lucide-react'

export interface NavItem {
  label: string
  href: string
  icon: LucideIcon
}

export const dashboardPathByTipo: Record<UserTipo, string> = {
  super_admin: '/dashboard/super-admin',
  administradora: '/dashboard/administradora',
  sindico: '/dashboard/sindico',
  morador: '/dashboard/morador',
  parceiro: '/dashboard/parceiro',
}

export const navByTipo: Record<UserTipo, NavItem[]> = {
  super_admin: [
    { label: 'Dashboard', href: '/dashboard/super-admin', icon: LayoutDashboard },
    { label: 'Administradoras', href: '/administradoras', icon: Building2 },
    { label: 'Condomínios', href: '/condominios', icon: Building2 },
    { label: 'Parceiros', href: '/parceiros', icon: Handshake },
    { label: 'Campanhas', href: '/campanhas', icon: Megaphone },
    { label: 'Relatórios', href: '/relatorios', icon: BarChart3 },
  ],
  administradora: [
    { label: 'Dashboard', href: '/dashboard/administradora', icon: LayoutDashboard },
    { label: 'Condomínios', href: '/condominios', icon: Building2 },
    { label: 'Moradores', href: '/moradores', icon: Users },
    { label: 'Relatórios', href: '/relatorios', icon: BarChart3 },
  ],
  sindico: [
    { label: 'Dashboard', href: '/dashboard/sindico', icon: LayoutDashboard },
    { label: 'Extrato de Créditos', href: '/creditos/extrato', icon: Wallet },
    { label: 'Moradores', href: '/moradores', icon: Users },
    { label: 'Pedidos', href: '/pedidos', icon: Receipt },
    { label: 'Relatórios', href: '/relatorios', icon: BarChart3 },
  ],
  morador: [
    { label: 'Dashboard', href: '/dashboard/morador', icon: LayoutDashboard },
    { label: 'Marketplace', href: '/marketplace', icon: ShoppingBag },
    { label: 'Meus Pedidos', href: '/pedidos', icon: Receipt },
    { label: 'Créditos do Condomínio', href: '/creditos/extrato', icon: Wallet },
  ],
  parceiro: [
    { label: 'Dashboard', href: '/dashboard/parceiro', icon: LayoutDashboard },
    { label: 'Produtos', href: '/produtos', icon: Package },
    { label: 'Serviços', href: '/servicos', icon: Wrench },
    { label: 'Pedidos Recebidos', href: '/pedidos', icon: Receipt },
  ],
}

export const tipoLabel: Record<UserTipo, string> = {
  super_admin: 'Super Admin',
  administradora: 'Administradora',
  sindico: 'Síndico',
  morador: 'Morador',
  parceiro: 'Parceiro',
}
