import { SetMetadata } from '@nestjs/common'
import type { UserTipo } from '../../modules/auth/entities/user.entity'

export const ROLES_KEY = 'roles'
export const Roles = (...roles: UserTipo[]) => SetMetadata(ROLES_KEY, roles)
