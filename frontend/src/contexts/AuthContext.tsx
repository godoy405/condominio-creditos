import * as React from 'react'
import type { Usuario } from '@/types'
import { login as loginRequest, logout as logoutRequest } from '@/services/auth'

interface AuthContextValue {
  usuario: Usuario | null
  isAuthenticated: boolean
  isLoading: boolean
  error: string | null
  login: (email: string, senha: string) => Promise<void>
  logout: () => Promise<void>
}

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined)

const STORAGE_KEY = 'usuario'

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = React.useState<Usuario | null>(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    return raw ? (JSON.parse(raw) as Usuario) : null
  })
  const [isLoading, setIsLoading] = React.useState(false)
  const [error, setError] = React.useState<string | null>(null)

  const login = React.useCallback(async (email: string, senha: string) => {
    setIsLoading(true)
    setError(null)
    try {
      const data = await loginRequest({ email, senha })
      localStorage.setItem('access_token', data.access_token)
      localStorage.setItem('refresh_token', data.refresh_token)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data.usuario))
      setUsuario(data.usuario)
    } catch (err) {
      const message = axiosErrorMessage(err)
      setError(message)
      throw err
    } finally {
      setIsLoading(false)
    }
  }, [])

  const logout = React.useCallback(async () => {
    await logoutRequest()
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    localStorage.removeItem(STORAGE_KEY)
    setUsuario(null)
  }, [])

  const value = React.useMemo(
    () => ({
      usuario,
      isAuthenticated: !!usuario,
      isLoading,
      error,
      login,
      logout,
    }),
    [usuario, isLoading, error, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = React.useContext(AuthContext)
  if (!context) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return context
}

function axiosErrorMessage(err: unknown): string {
  if (
    typeof err === 'object' &&
    err !== null &&
    'response' in err &&
    typeof (err as { response?: { data?: { message?: string } } }).response?.data
      ?.message === 'string'
  ) {
    return (err as { response: { data: { message: string } } }).response.data.message
  }
  return 'Não foi possível entrar. Verifique suas credenciais e tente novamente.'
}
