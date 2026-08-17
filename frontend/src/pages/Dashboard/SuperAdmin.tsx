import { useQuery } from '@tanstack/react-query'
import { Building2, CreditCard, Handshake, ShoppingCart, Users, Wallet } from 'lucide-react'

import { StatCard } from '@/components/Cards/StatCard'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { LoadingState } from '@/components/common/LoadingState'
import { EmptyState } from '@/components/common/EmptyState'
import { CreditsAreaChart } from '@/components/Charts/CreditsAreaChart'
import { getSuperAdminDashboard } from '@/services/dashboard'
import { formatCurrency } from '@/lib/format'

const serieDemo = [
  { mes: 'Mar', creditosGerados: 4200, creditosUtilizados: 1800 },
  { mes: 'Abr', creditosGerados: 5100, creditosUtilizados: 2400 },
  { mes: 'Mai', creditosGerados: 6300, creditosUtilizados: 3100 },
  { mes: 'Jun', creditosGerados: 7000, creditosUtilizados: 4200 },
  { mes: 'Jul', creditosGerados: 8450, creditosUtilizados: 5000 },
  { mes: 'Ago', creditosGerados: 9200, creditosUtilizados: 6100 },
]

export function SuperAdminDashboard() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['dashboard', 'super-admin'],
    queryFn: getSuperAdminDashboard,
    retry: false,
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Visão geral da plataforma</h1>
        <p className="text-muted-foreground text-sm">
          Indicadores consolidados de todos os condomínios e parceiros.
        </p>
      </div>

      {isLoading && <LoadingState label="Carregando indicadores..." />}

      {isError && (
        <EmptyState
          icon={Wallet}
          title="API ainda não conectada"
          description="Suba o backend (npm run start:dev) para ver os indicadores reais aqui. Exibindo o layout com dados de exemplo abaixo."
        />
      )}

      {!isLoading && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              label="Condomínios ativos"
              value={String(data?.totalCondominios ?? 128)}
              icon={Building2}
              trend={{ value: '+12% no mês', direction: 'up' }}
            />
            <StatCard
              label="Moradores cadastrados"
              value={String(data?.totalMoradores ?? 8542)}
              icon={Users}
              trend={{ value: '+6% no mês', direction: 'up' }}
              accent="accent"
            />
            <StatCard
              label="Parceiros homologados"
              value={String(data?.totalParceiros ?? 214)}
              icon={Handshake}
              accent="primary"
            />
            <StatCard
              label="Compras + Serviços"
              value={String((data?.totalCompras ?? 3120) + (data?.totalServicos ?? 940))}
              icon={ShoppingCart}
              accent="warning"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Créditos gerados x utilizados</CardTitle>
                <CardDescription>Últimos 6 meses, consolidado da plataforma</CardDescription>
              </CardHeader>
              <CardContent>
                <CreditsAreaChart data={serieDemo} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Financeiro</CardTitle>
                <CardDescription>Volume movimentado no período</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FinanceRow
                  icon={CreditCard}
                  label="Volume financeiro"
                  value={formatCurrency(data?.volumeFinanceiro ?? 482300)}
                />
                <FinanceRow
                  icon={Wallet}
                  label="Créditos gerados"
                  value={formatCurrency(data?.creditosGerados ?? 61200)}
                />
                <FinanceRow
                  icon={Wallet}
                  label="Créditos utilizados"
                  value={formatCurrency(data?.creditosUtilizados ?? 32900)}
                />
                <FinanceRow
                  icon={CreditCard}
                  label="Receita da plataforma"
                  value={formatCurrency(data?.receitaPlataforma ?? 18740)}
                />
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  )
}

function FinanceRow({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Wallet
  label: string
  value: string
}) {
  return (
    <div className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0">
      <div className="flex items-center gap-2">
        <Icon className="text-muted-foreground size-4" />
        <span className="text-sm">{label}</span>
      </div>
      <span className="text-sm font-semibold">{value}</span>
    </div>
  )
}
