import { Loader2 } from 'lucide-react'

export function LoadingState({ label = 'Carregando...' }: { label?: string }) {
  return (
    <div className="text-muted-foreground flex flex-col items-center justify-center gap-2 py-16 text-sm">
      <Loader2 className="size-6 animate-spin" />
      {label}
    </div>
  )
}
