'use client'

import { useState, useTransition } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { PauseCircle, PlayCircle, Loader2 } from 'lucide-react'

interface ToggleAtivoButtonProps {
  linkId: string
  ativo: boolean
}

export function ToggleAtivoButton({ linkId, ativo: ativoInicial }: ToggleAtivoButtonProps) {
  const router = useRouter()
  const [ativo, setAtivo] = useState(ativoInicial)
  const [isPending, startTransition] = useTransition()
  const [isLoading, setIsLoading] = useState(false)

  async function handleToggle() {
    setIsLoading(true)
    try {
      const res = await fetch(`/api/links/${linkId}/toggle`, { method: 'PATCH' })
      if (!res.ok) throw new Error('Falha ao atualizar status')
      const data = await res.json()
      setAtivo(data.ativo)
      // Revalida a página para atualizar badges e outros componentes server
      startTransition(() => router.refresh())
    } catch (err) {
      console.error(`[ToggleAtivoButton] Erro ao atualizar status: ${err}`)
      alert('Erro ao atualizar o status do link. Tente novamente.')
    } finally {
      setIsLoading(false)
    }
  }

  const carregando = isLoading || isPending

  return (
    <Button
      id="btn-toggle-ativo"
      variant={ativo ? 'secondary' : 'primary'}
      size="sm"
      className={`w-full sm:w-auto h-10 sm:h-9 font-semibold gap-2 transition-all ${
        ativo
          ? 'border-amber-200 text-amber-700 hover:bg-amber-50 hover:border-amber-300'
          : 'bg-emerald-600 hover:bg-emerald-700 text-white border-0'
      }`}
      onClick={handleToggle}
      disabled={carregando}
    >
      {carregando ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : ativo ? (
        <PauseCircle className="h-4 w-4" />
      ) : (
        <PlayCircle className="h-4 w-4" />
      )}
      {carregando ? 'Aguarde...' : ativo ? 'Pausar link' : 'Ativar link'}
    </Button>
  )
}
