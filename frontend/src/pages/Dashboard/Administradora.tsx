import { Building2, TrendingUp, Users, Wallet } from 'lucide-react'

import { StatCard } from '@/components/Cards/StatCard'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { formatCurrency } from '@/lib/format'

const condominios = [
  { nome: 'Residencial Jardim das Flores', unidades: 96, saldo: 2350, status: 'ativo' as const },
  { nome: 'Edifício Bela Vista', unidades: 48, saldo: 1180, status: 'ativo' as const },
  { nome: 'Condomínio Parque Verde', unidades: 132, saldo: 4720, status: 'ativo' as const },
  { nome: 'Residencial Monte Alto', unidades: 60, saldo: 640, status: 'pendente' as const },
]

export function AdministradoraDashboard() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Painel da administradora</h1>
        <p className="text-muted-foreground text-sm">
          Condomínios sob sua gestão e o desempenho de créditos de cada um.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Condomínios geridos" value="12" icon={Building2} />
        <StatCard label="Moradores totais" value="1.284" icon={Users} accent="accent" />
        <StatCard
          label="Créditos acumulados"
          value={formatCurrency(38940)}
          icon={Wallet}
          accent="primary"
        />
        <StatCard
          label="Crescimento mensal"
          value="+8,4%"
          icon={TrendingUp}
          accent="success"
          trend={{ value: 'vs. mês anterior', direction: 'up' }}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Condomínios</CardTitle>
          <CardDescription>Saldo de créditos por condomínio</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Condomínio</TableHead>
                <TableHead>Unidades</TableHead>
                <TableHead>Saldo de créditos</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {condominios.map((c) => (
                <TableRow key={c.nome}>
                  <TableCell className="font-medium">{c.nome}</TableCell>
                  <TableCell>{c.unidades}</TableCell>
                  <TableCell>{formatCurrency(c.saldo)}</TableCell>
                  <TableCell>
                    <Badge variant={c.status === 'ativo' ? 'success' : 'warning'}>
                      {c.status === 'ativo' ? 'Ativo' : 'Pendente'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
