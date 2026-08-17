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
import { formatCurrency, formatDateTime } from '@/lib/format'
import type { Pedido, PedidoStatus } from '@/types'

const statusConfig: Record<
  PedidoStatus,
  { label: string; variant: 'default' | 'secondary' | 'success' | 'warning' | 'destructive' }
> = {
  aguardando_pagamento: { label: 'Aguardando pagamento', variant: 'warning' },
  pago: { label: 'Pago', variant: 'secondary' },
  em_preparo: { label: 'Em preparo', variant: 'default' },
  enviado: { label: 'Enviado', variant: 'default' },
  concluido: { label: 'Concluído', variant: 'success' },
  cancelado: { label: 'Cancelado', variant: 'destructive' },
}

const pedidosDemo: Pedido[] = [
  {
    id: '1',
    numero: '#0123',
    parceiroNome: 'Supermercado Bom Preço',
    condominioId: 'c1',
    valorTotal: 189.9,
    valorCredito: 11.4,
    status: 'concluido',
    createdAt: '2026-08-10T14:32:00',
  },
  {
    id: '2',
    numero: '#0124',
    parceiroNome: 'CleanCasa',
    condominioId: 'c1',
    valorTotal: 64.5,
    valorCredito: 3.87,
    status: 'em_preparo',
    createdAt: '2026-08-11T09:10:00',
  },
  {
    id: '3',
    numero: '#0125',
    parceiroNome: 'Farmácia Vida',
    condominioId: 'c1',
    valorTotal: 99.9,
    valorCredito: 5.99,
    status: 'aguardando_pagamento',
    createdAt: '2026-08-12T18:47:00',
  },
  {
    id: '4',
    numero: '#0126',
    parceiroNome: 'PetLar',
    condominioId: 'c1',
    valorTotal: 149.0,
    valorCredito: 8.94,
    status: 'cancelado',
    createdAt: '2026-08-09T11:02:00',
  },
]

export function PedidosPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Pedidos</h1>
        <p className="text-muted-foreground text-sm">
          Acompanhe o status das compras e o crédito gerado por cada uma.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Todos os pedidos</CardTitle>
          <CardDescription>{pedidosDemo.length} pedidos encontrados</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Pedido</TableHead>
                <TableHead>Parceiro</TableHead>
                <TableHead>Data</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Valor</TableHead>
                <TableHead className="text-right">Crédito gerado</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pedidosDemo.map((pedido) => (
                <TableRow key={pedido.id}>
                  <TableCell className="font-medium">{pedido.numero}</TableCell>
                  <TableCell>{pedido.parceiroNome}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {formatDateTime(pedido.createdAt)}
                  </TableCell>
                  <TableCell>
                    <Badge variant={statusConfig[pedido.status].variant}>
                      {statusConfig[pedido.status].label}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    {formatCurrency(pedido.valorTotal)}
                  </TableCell>
                  <TableCell className="text-success text-right font-semibold">
                    +{formatCurrency(pedido.valorCredito)}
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
