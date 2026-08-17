export type UserTipo =
  | 'super_admin'
  | 'administradora'
  | 'sindico'
  | 'morador'
  | 'parceiro'

export type StatusGenerico = 'ativo' | 'inativo' | 'pendente' | 'bloqueado'

export interface Usuario {
  id: string
  nome: string
  email: string
  telefone?: string
  tipo: UserTipo
  status: StatusGenerico
  avatarUrl?: string
}

export interface Condominio {
  id: string
  nome: string
  administradoraId: string
  enderecoResumo: string
  totalUnidades: number
  totalMoradores: number
  saldoCreditos: number
  status: StatusGenerico
}

export type PedidoStatus =
  | 'aguardando_pagamento'
  | 'pago'
  | 'em_preparo'
  | 'enviado'
  | 'concluido'
  | 'cancelado'

export interface Pedido {
  id: string
  numero: string
  parceiroNome: string
  condominioId: string
  valorTotal: number
  valorCredito: number
  status: PedidoStatus
  createdAt: string
}

export type ExtratoTipo = 'credito' | 'debito' | 'estorno'

export interface ExtratoLancamento {
  id: string
  data: string
  descricao: string
  tipo: ExtratoTipo
  valor: number
  saldoPosterior: number
}

export interface Produto {
  id: string
  nome: string
  descricao: string
  preco: number
  categoria: string
  parceiroNome: string
  imagemUrl?: string
}

export interface CategoriaRanking {
  categoria: string
  valor: number
}

export interface SerieMensal {
  mes: string
  creditosGerados: number
  creditosUtilizados: number
}

export interface StatDashboard {
  totalCondominios: number
  totalMoradores: number
  totalParceiros: number
  totalCompras: number
  totalServicos: number
  volumeFinanceiro: number
  creditosGerados: number
  creditosUtilizados: number
  receitaPlataforma: number
}
