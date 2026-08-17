import { ArrowDownCircle, ArrowUpCircle, RotateCcw, Wallet } from 'lucide-react'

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
import { formatCurrency, formatDate } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { ExtratoLancamento } from '@/types'

const lancamentos: ExtratoLancamento[] = [
  {
    id: '1',
    data: '2026-08-10',
    descricao: 'Compra Supermercado Bom Preço',
    tipo: 'credito',
    valor: 30,
    saldoPosterior: 30,
  },
  {
    id: '2',
    data: '2026-08-05',
    descricao: 'Serviço de limpeza — Clean Casa',
    tipo: 'credito',
    valor: 50,
    saldoPosterior: 80,
  },
  {
    id: '3',
    data: '2026-07-30',
    descricao: 'Amortização — competência 2026-07',
    tipo: 'debito',
    valor: 100,
    saldoPosterior: -20,
  },
  {
    id: '4',
    data: '2026-07-22',
    descricao: 'Estorno — Pedido #118 cancelado',
    tipo: 'estorno',
    valor: -15,
    saldoPosterior: 80,
  },
]

const tipoConfig: Record<
  ExtratoLancamento['tipo'],
  { label: string; icon: typeof ArrowUpCircle; className: string }
> = {
  credito: { label: 'Crédito', icon: ArrowUpCircle, className: 'text-success' },
  debito: { label: 'Débito', icon: ArrowDownCircle, className: 'text-destructive' },
  estorno: { label: 'Estorno', icon: RotateCcw, className: 'text-warning' },
}

export function ExtratoCreditosPage() {
  const saldoAtual = lancamentos[0]?.saldoPosterior ?? 0

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Extrato de Créditos</h1>
        <p className="text-muted-foreground text-sm">
          Histórico completo de créditos, débitos e estornos do condomínio.
        </p>
      </div>

      <Card className="border-primary/20 bg-gradient-to-br from-primary/10 via-card to-card">
        <CardContent className="flex items-center gap-4 pt-6">
          <div className="bg-primary text-primary-foreground flex size-12 items-center justify-center rounded-xl">
            <Wallet className="size-6" />
          </div>
          <div>
            <p className="text-muted-foreground text-sm">Saldo atual</p>
            <p className="text-3xl font-semibold tracking-tight">{formatCurrency(saldoAtual)}</p>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Movimentações</CardTitle>
          <CardDescription>Ledger — cada lançamento é imutável e auditável</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Data</TableHead>
                <TableHead>Descrição</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead className="text-right">Saldo</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {lancamentos.map((item) => {
                const config = tipoConfig[item.tipo]
                return (
                  <TableRow key={item.id}>
                    <TableCell className="text-muted-foreground">
                      {formatDate(item.data)}
                    </TableCell>
                    <TableCell className="font-medium">{item.descricao}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={cn('gap-1', config.className)}>
                        <config.icon className="size-3.5" />
                        {config.label}
                      </Badge>
                    </TableCell>
                    <TableCell
                      className={cn(
                        'text-right font-semibold',
                        item.valor >= 0 ? 'text-success' : 'text-destructive',
                      )}
                    >
                      {item.valor >= 0 ? '+' : ''}
                      {formatCurrency(item.valor)}
                    </TableCell>
                    <TableCell className="text-right">
                      {formatCurrency(item.saldoPosterior)}
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}
