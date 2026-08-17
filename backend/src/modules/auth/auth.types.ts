import type { UserTipo } from './entities/user.entity'

export interface AuthenticatedUser {
  id: string
  tipo: UserTipo
  administradoraId: string | null
}

export interface JwtPayload {
  sub: string
  tipo: UserTipo
  administradoraId: string | null
}
