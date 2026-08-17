import { DollarSign, Package, Receipt, TrendingUp } from 'lucide-react'

import { StatCard } from '@/components/Cards/StatCard'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { CreditsAreaChart } from '@/components/Charts/CreditsAreaChart'
import { formatCurrency } from '@/lib/format'

const vendasDemo = [
  { mes: 'Mar', creditosGerados: 3200, creditosUtilizados: 320 },
  { mes: 'Abr', creditosGerados: 4100, creditosUtilizados: 410 },
  { mes: 'Mai', creditosGerados: 3800, creditosUtilizados: 380 },
  { mes: 'Jun', creditosGerados: 5200, creditosUtilizados: 520 },
  { mes: 'Jul', creditosGerados: 6100, creditosUtilizados: 610 },
  { mes: 'Ago', creditosGerados: 7300, creditosUtilizados: 730 },
]

export function ParceiroDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Painel do parceiro</h1>
        <p className="text-muted-foreground text-sm">
          Vendas, comissões e repasses gerados na plataforma.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Vendas no mês"
          value={formatCurrency(7300)}
          icon={DollarSign}
          accent="primary"
        />
        <StatCard label="Pedidos recebidos" value="42" icon={Receipt} accent="accent" />
        <StatCard label="Produtos ativos" value="18" icon={Package} accent="warning" />
        <StatCard
          label="Comissão gerada"
          value={formatCurrency(730)}
          icon={TrendingUp}
          accent="success"
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Vendas x comissão</CardTitle>
          <CardDescription>Últimos 6 meses</CardDescription>
        </CardHeader>
        <CardContent>
          <CreditsAreaChart data={vendasDemo} />
        </CardContent>
      </Card>
    </div>
  )
}
