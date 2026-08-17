import { Building2, PiggyBank, ShoppingBag, Trophy, Users, Wrench } from 'lucide-react'

import { StatCard } from '@/components/Cards/StatCard'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { CreditsAreaChart } from '@/components/Charts/CreditsAreaChart'
import { CategoryBarChart } from '@/components/Charts/CategoryBarChart'
import { formatCurrency } from '@/lib/format'
import { useAuth } from '@/contexts/AuthContext'

const serieDemo = [
  { mes: 'Mar', creditosGerados: 180, creditosUtilizados: 0 },
  { mes: 'Abr', creditosGerados: 240, creditosUtilizados: 100 },
  { mes: 'Mai', creditosGerados: 310, creditosUtilizados: 100 },
  { mes: 'Jun', creditosGerados: 260, creditosUtilizados: 150 },
  { mes: 'Jul', creditosGerados: 390, creditosUtilizados: 200 },
  { mes: 'Ago', creditosGerados: 420, creditosUtilizados: 300 },
]

const rankingDemo = [
  { categoria: 'Supermercado', valor: 820 },
  { categoria: 'Limpeza', valor: 540 },
  { categoria: 'Manutenção', valor: 410 },
  { categoria: 'Farmácia', valor: 290 },
  { categoria: 'Jardinagem', valor: 180 },
]

export function SindicoDashboard() {
  const { usuario } = useAuth()

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">
            Olá, {usuario?.nome?.split(' ')[0] ?? 'Síndico'}
          </h1>
          <p className="text-muted-foreground text-sm">
            Acompanhe os créditos e a atividade do seu condomínio.
          </p>
        </div>
        <Badge variant="accent" className="w-fit text-sm">
          <Building2 className="size-3.5" />
          Residencial Jardim das Flores
        </Badge>
      </div>

      <Card className="border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card">
        <CardContent className="flex flex-col items-start justify-between gap-4 pt-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="bg-primary text-primary-foreground flex size-12 items-center justify-center rounded-xl">
              <PiggyBank className="size-6" />
            </div>
            <div>
              <p className="text-muted-foreground text-sm">Saldo de créditos disponível</p>
              <p className="text-3xl font-semibold tracking-tight">{formatCurrency(2350)}</p>
            </div>
          </div>
          <p className="text-muted-foreground max-w-xs text-sm">
            Esse valor pode ser usado para amortizar o boleto condominial do próximo mês.
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Moradores ativos" value="86" icon={Users} accent="accent" />
        <StatCard label="Compras no mês" value="34" icon={ShoppingBag} accent="primary" />
        <StatCard label="Serviços contratados" value="12" icon={Wrench} accent="warning" />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Créditos gerados x utilizados</CardTitle>
            <CardDescription>Últimos 6 meses</CardDescription>
          </CardHeader>
          <CardContent>
            <CreditsAreaChart data={serieDemo} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="text-warning size-4" />
              Ranking de categorias
            </CardTitle>
            <CardDescription>Categorias que mais geraram créditos</CardDescription>
          </CardHeader>
          <CardContent>
            <CategoryBarChart data={rankingDemo} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
