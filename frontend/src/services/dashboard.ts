import { api } from '@/services/api'
import type { CategoriaRanking, SerieMensal, StatDashboard } from '@/types'

export interface CondominioDashboard {
  totalMoradores: number
  totalUnidades: number
  comprasRealizadas: number
  servicosContratados: number
  saldoCreditos: number
  creditosUtilizados: number
  economiaGerada: number
  serieMensal: SerieMensal[]
  rankingCategorias: CategoriaRanking[]
}

export interface MoradorDashboard {
  comprasRealizadas: number
  servicosContratados: number
  creditosGeradosCondominio: number
  historicoRecente: { descricao: string; data: string; valor: number }[]
}

export async function getSuperAdminDashboard(): Promise<StatDashboard> {
  const { data } = await api.get<StatDashboard>('/dashboard/super-admin')
  return data
}

export async function getCondominioDashboard(
  condominioId: string,
): Promise<CondominioDashboard> {
  const { data } = await api.get<CondominioDashboard>(
    `/dashboard/condominios/${condominioId}`,
  )
  return data
}

export async function getMoradorDashboard(
  moradorId: string,
): Promise<MoradorDashboard> {
  const { data } = await api.get<MoradorDashboard>(
    `/dashboard/moradores/${moradorId}`,
  )
  return data
}
