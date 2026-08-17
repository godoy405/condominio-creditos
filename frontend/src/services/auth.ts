import { api } from '@/services/api'
import type { Usuario } from '@/types'

export interface LoginPayload {
  email: string
  senha: string
}

export interface LoginResponse {
  access_token: string
  refresh_token: string
  usuario: Usuario
  mfaRequired?: boolean
  mfaToken?: string
}

export async function login(payload: LoginPayload): Promise<LoginResponse> {
  const { data } = await api.post<LoginResponse>('/auth/login', payload)
  return data
}

export async function logout(): Promise<void> {
  const refreshToken = localStorage.getItem('refresh_token')
  if (refreshToken) {
    await api.post('/auth/logout', { refresh_token: refreshToken }).catch(() => undefined)
  }
}
