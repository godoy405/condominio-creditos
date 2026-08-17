import { randomBytes, createHash } from 'node:crypto'

import { Injectable, UnauthorizedException } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { JwtService } from '@nestjs/jwt'
import { InjectRepository } from '@nestjs/typeorm'
import * as bcrypt from 'bcryptjs'
import { IsNull, MoreThan, Repository } from 'typeorm'

import { User } from './entities/user.entity'
import { RefreshToken } from './entities/refresh-token.entity'
import type { JwtPayload } from './auth.types'

export interface TokenPair {
  access_token: string
  refresh_token: string
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
    @InjectRepository(RefreshToken)
    private readonly refreshTokensRepository: Repository<RefreshToken>,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async login(email: string, senha: string) {
    const user = await this.usersRepository.findOne({ where: { email } })
    if (!user) throw new UnauthorizedException('Credenciais inválidas.')

    const senhaValida = await bcrypt.compare(senha, user.senhaHash)
    if (!senhaValida) throw new UnauthorizedException('Credenciais inválidas.')

    if (user.status === 'bloqueado' || user.status === 'inativo') {
      throw new UnauthorizedException('Usuário sem acesso à plataforma.')
    }

    const tokens = await this.issueTokenPair(user)
    return { ...tokens, usuario: this.toPublicUser(user) }
  }

  async refresh(refreshTokenPlain: string) {
    const tokenHash = this.hashToken(refreshTokenPlain)
    const stored = await this.refreshTokensRepository.findOne({
      where: { tokenHash, revokedAt: IsNull(), expiresAt: MoreThan(new Date()) },
    })
    if (!stored) throw new UnauthorizedException('Sessão expirada.')

    const user = await this.usersRepository.findOne({ where: { id: stored.userId } })
    if (!user) throw new UnauthorizedException('Sessão inválida.')

    stored.revokedAt = new Date()
    await this.refreshTokensRepository.save(stored)

    return this.issueTokenPair(user)
  }

  async logout(refreshTokenPlain: string): Promise<void> {
    const tokenHash = this.hashToken(refreshTokenPlain)
    await this.refreshTokensRepository.update({ tokenHash }, { revokedAt: new Date() })
  }

  private async issueTokenPair(user: User): Promise<TokenPair> {
    const payload: JwtPayload = {
      sub: user.id,
      tipo: user.tipo,
      administradoraId: user.administradoraId,
    }
    const access_token = await this.jwtService.signAsync(payload)

    const refreshTokenPlain = randomBytes(48).toString('hex')
    const refreshExpiresIn = this.configService.get<string>('JWT_REFRESH_EXPIRES_IN', '7d')
    const expiresAt = new Date(Date.now() + parseDurationMs(refreshExpiresIn))

    const refreshToken = this.refreshTokensRepository.create({
      userId: user.id,
      tokenHash: this.hashToken(refreshTokenPlain),
      expiresAt,
    })
    await this.refreshTokensRepository.save(refreshToken)

    return { access_token, refresh_token: refreshTokenPlain }
  }

  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex')
  }

  private toPublicUser(user: User) {
    return {
      id: user.id,
      nome: user.nome,
      email: user.email,
      telefone: user.telefone ?? undefined,
      tipo: user.tipo,
      status: user.status,
    }
  }
}

export function parseDurationMs(duration: string): number {
  const match = /^(\d+)([smhd])$/.exec(duration.trim())
  if (!match) return 7 * 24 * 60 * 60 * 1000
  const value = Number(match[1])
  const unitMs = { s: 1000, m: 60_000, h: 3_600_000, d: 86_400_000 }[match[2] as 's' | 'm' | 'h' | 'd']
  return value * unitMs
}
