import * as React from 'react'
import { Search, ShoppingCart, Sparkles } from 'lucide-react'

import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card'
import { formatCurrency } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { Produto } from '@/types'

const categorias = [
  'Todos',
  'Supermercado',
  'Farmácia',
  'Pet Shop',
  'Material de Construção',
  'Limpeza',
  'Eletrônicos',
]

const produtosDemo: Produto[] = [
  {
    id: '1',
    nome: 'Cesta básica família',
    descricao: 'Itens essenciais para o mês',
    preco: 189.9,
    categoria: 'Supermercado',
    parceiroNome: 'Supermercado Bom Preço',
  },
  {
    id: '2',
    nome: 'Kit higiene e limpeza',
    descricao: 'Produtos de limpeza multiuso',
    preco: 64.5,
    categoria: 'Limpeza',
    parceiroNome: 'CleanCasa',
  },
  {
    id: '3',
    nome: 'Ração premium 15kg',
    descricao: 'Ração para cães adultos',
    preco: 149.0,
    categoria: 'Pet Shop',
    parceiroNome: 'PetLar',
  },
  {
    id: '4',
    nome: 'Kit ferramentas básico',
    descricao: '32 peças para reparos domésticos',
    preco: 129.9,
    categoria: 'Material de Construção',
    parceiroNome: 'Casa & Cia',
  },
  {
    id: '5',
    nome: 'Medidor de pressão digital',
    descricao: 'Aparelho de braço com validação Anvisa',
    preco: 99.9,
    categoria: 'Farmácia',
    parceiroNome: 'Farmácia Vida',
  },
  {
    id: '6',
    nome: 'Smart lâmpada Wi-Fi',
    descricao: 'Controle por app, compatível com Alexa',
    preco: 59.9,
    categoria: 'Eletrônicos',
    parceiroNome: 'TechHome',
  },
]

export function MarketplacePage() {
  const [categoria, setCategoria] = React.useState('Todos')
  const [busca, setBusca] = React.useState('')

  const produtos = produtosDemo.filter((p) => {
    const matchCategoria = categoria === 'Todos' || p.categoria === categoria
    const matchBusca = p.nome.toLowerCase().includes(busca.toLowerCase())
    return matchCategoria && matchBusca
  })

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Marketplace</h1>
          <p className="text-muted-foreground text-sm">
            Cada compra gera créditos para o seu condomínio.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
          <Input
            placeholder="Buscar produtos..."
            className="pl-9"
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {categorias.map((c) => (
          <button
            key={c}
            onClick={() => setCategoria(c)}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
              categoria === c
                ? 'bg-primary text-primary-foreground border-primary'
                : 'text-muted-foreground hover:bg-accent/10 border-border',
            )}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {produtos.map((produto) => (
          <Card key={produto.id} className="overflow-hidden pt-0">
            <div className="from-primary/15 via-accent/10 to-secondary flex h-32 items-center justify-center bg-gradient-to-br">
              <Sparkles className="text-primary/50 size-10" />
            </div>
            <CardHeader className="pt-4">
              <Badge variant="secondary" className="w-fit">
                {produto.categoria}
              </Badge>
              <h3 className="font-semibold">{produto.nome}</h3>
              <p className="text-muted-foreground text-xs">{produto.parceiroNome}</p>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-sm">{produto.descricao}</p>
            </CardContent>
            <CardFooter className="flex items-center justify-between">
              <span className="text-lg font-semibold">{formatCurrency(produto.preco)}</span>
              <Button size="sm">
                <ShoppingCart className="size-4" />
                Comprar
              </Button>
            </CardFooter>
          </Card>
        ))}

        {produtos.length === 0 && (
          <p className="text-muted-foreground col-span-full py-10 text-center text-sm">
            Nenhum produto encontrado para essa busca.
          </p>
        )}
      </div>
    </div>
  )
}
