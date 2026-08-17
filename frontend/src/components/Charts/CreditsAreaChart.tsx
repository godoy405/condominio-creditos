import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import type { SerieMensal } from '@/types'
import { formatCurrency } from '@/lib/format'

export function CreditsAreaChart({ data }: { data: SerieMensal[] }) {
  return (
    <ResponsiveContainer width="100%" height={280}>
      <AreaChart data={data} margin={{ left: 4, right: 12, top: 8, bottom: 0 }}>
        <defs>
          <linearGradient id="gerados" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--chart-1)" stopOpacity={0.35} />
            <stop offset="95%" stopColor="var(--chart-1)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="utilizados" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="var(--chart-3)" stopOpacity={0.3} />
            <stop offset="95%" stopColor="var(--chart-3)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid vertical={false} stroke="var(--border)" />
        <XAxis
          dataKey="mes"
          tickLine={false}
          axisLine={false}
          tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          width={56}
          tick={{ fill: 'var(--muted-foreground)', fontSize: 12 }}
          tickFormatter={(v: number) => formatCurrency(v).replace(',00', '')}
        />
        <Tooltip
          formatter={(value) => formatCurrency(Number(value))}
          contentStyle={{
            background: 'var(--card)',
            border: '1px solid var(--border)',
            borderRadius: 10,
            color: 'var(--card-foreground)',
            fontSize: 13,
          }}
        />
        <Area
          type="monotone"
          dataKey="creditosGerados"
          name="Créditos gerados"
          stroke="var(--chart-1)"
          fill="url(#gerados)"
          strokeWidth={2}
        />
        <Area
          type="monotone"
          dataKey="creditosUtilizados"
          name="Créditos utilizados"
          stroke="var(--chart-3)"
          fill="url(#utilizados)"
          strokeWidth={2}
        />
      </AreaChart>
    </ResponsiveContainer>
  )
}
