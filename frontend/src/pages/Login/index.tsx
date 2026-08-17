import * as React from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import { Landmark, Loader2, Lock, Mail } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { useAuth } from '@/contexts/AuthContext'
import { dashboardPathByTipo } from '@/routes/navigation'

export function LoginPage() {
  const { login, isAuthenticated, isLoading, error, usuario } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = React.useState('')
  const [senha, setSenha] = React.useState('')

  if (isAuthenticated && usuario) {
    return <Navigate to={dashboardPathByTipo[usuario.tipo]} replace />
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    try {
      await login(email, senha)
      navigate('/', { replace: true })
    } catch {
      // erro tratado via `error` do AuthContext
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-sidebar via-sidebar to-primary/30 p-4">
      <div className="pointer-events-none absolute -top-24 -left-24 size-96 rounded-full bg-primary/30 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 -bottom-24 size-96 rounded-full bg-accent/20 blur-3xl" />

      <div className="relative z-10 w-full max-w-sm">
        <div className="mb-6 flex flex-col items-center gap-2 text-center text-sidebar-foreground">
          <div className="bg-sidebar-primary text-sidebar-primary-foreground flex size-12 items-center justify-center rounded-xl shadow-lg">
            <Landmark className="size-6" />
          </div>
          <h1 className="text-xl font-semibold">Condomínio+</h1>
          <p className="text-sm text-sidebar-foreground/70">
            Créditos e benefícios para o seu condomínio
          </p>
        </div>

        <Card className="border-white/10 shadow-2xl">
          <CardHeader>
            <CardTitle>Entrar</CardTitle>
            <CardDescription>Acesse sua conta para continuar</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="email">E-mail</Label>
                <div className="relative">
                  <Mail className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="voce@exemplo.com"
                    className="pl-9"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="senha">Senha</Label>
                <div className="relative">
                  <Lock className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
                  <Input
                    id="senha"
                    type="password"
                    placeholder="••••••••"
                    className="pl-9"
                    value={senha}
                    onChange={(e) => setSenha(e.target.value)}
                    autoComplete="current-password"
                    required
                  />
                </div>
              </div>

              {error && (
                <p className="bg-destructive/10 text-destructive rounded-md px-3 py-2 text-sm">
                  {error}
                </p>
              )}

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading && <Loader2 className="size-4 animate-spin" />}
                Entrar
              </Button>
            </form>
          </CardContent>
        </Card>

        <p className="text-sidebar-foreground/50 mt-6 text-center text-xs">
          Plataforma de Benefícios e Créditos para Condomínios
        </p>
      </div>
    </div>
  )
}
