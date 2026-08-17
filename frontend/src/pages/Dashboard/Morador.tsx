import { Gift, PiggyBank, Receipt, ShoppingBag } from 'lucide-react'

import { StatCard } from '@/components/Cards/StatCard'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { formatCurrency, formatDate } from '@/lib/format'
import { useAuth } from '@/contexts/AuthContext'

const historico = [
  { descricao: 'Compra Supermercado Bom Preço', data: '2026-08-10', valor: 30 },
  { descricao: 'Serviço de limpeza — Clean Casa', data: '2026-08-05', valor: 50 },
  { descricao: 'Compra Farmácia Vida', data: '2026-07-28', valor: 18 },
]

export function MoradorDashboard() {
  const { usuario } = useAuth()

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Olá, {usuario?.nome?.split(' ')[0] ?? 'morador'}!
        </h1>
        <p className="text-muted-foreground text-sm">
          Veja o impacto das suas compras no seu condomínio.
        </p>
      </div>

      <Card className="border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card">
        <CardContent className="flex flex-col items-start justify-between gap-4 pt-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="bg-primary text-primary-foreground flex size-12 items-center justify-center rounded-xl">
              <PiggyBank className="size-6" />
            </div>
            <div>
              <p className="text-muted-foreground text-sm">
                Créditos gerados por você para o condomínio
              </p>
              <p className="text-3xl font-semibold tracking-tight">{formatCurrency(214)}</p>
            </div>
          </div>
          <Button>
            <ShoppingBag className="size-4" />
            Ir para o Marketplace
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Compras realizadas" value="9" icon={ShoppingBag} accent="primary" />
        <StatCard label="Serviços contratados" value="3" icon={Receipt} accent="accent" />
        <StatCard label="Benefícios disponíveis" value="12" icon={Gift} accent="warning" />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Histórico recente</CardTitle>
          <CardDescription>Suas últimas compras e os créditos gerados</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {historico.map((item) => (
            <div
              key={item.descricao}
              className="flex items-center justify-between border-b pb-3 last:border-0 last:pb-0"
            >
              <div>
                <p className="text-sm font-medium">{item.descricao}</p>
                <p className="text-muted-foreground text-xs">{formatDate(item.data)}</p>
              </div>
              <span className="text-success text-sm font-semibold">
                +{formatCurrency(item.valor)}
              </span>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  )
}
