'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { AlertCircle } from 'lucide-react'

interface BotaoCancelarPlanoProps {
  totalLinks: number
}

export function BotaoCancelarPlano({ totalLinks }: BotaoCancelarPlanoProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const temExcesso = totalLinks > 3

  async function handleCancelar() {
    setLoading(true)
    try {
      const resp = await fetch('/api/auth/cancelar', { method: 'POST' })
      if (!resp.ok) throw new Error()
      
      router.refresh() // Atualiza UI com novo plano
      setShowConfirm(false)
    } catch {
      alert('Erro ao cancelar plano. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  if (showConfirm) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-2xl p-6 space-y-4 animate-slide-up">
        <div className="flex gap-3">
          <AlertCircle className="h-6 w-6 text-red-500 flex-shrink-0" />
          <div className="space-y-1">
            <h4 className="font-bold text-red-900">Tem certeza?</h4>
            <p className="text-sm text-red-700">
               {temExcesso 
                 ? `Atenção: Você tem ${totalLinks} links criados. No plano grátis o limite é 3. Você não poderá criar novos links até excluir os excedentes.` 
                 : 'Seu plano voltará a ser o Grátis e seu limite de 3 links será restaurado.'}
            </p>
          </div>
        </div>
        <div className="flex gap-2">
           <Button variant="ghost" className="bg-white border-red-200 text-red-500 hover:bg-red-100" onClick={handleCancelar} loading={loading}>
              Sim, encerrar plano Pro
           </Button>
           <Button variant="secondary" onClick={() => setShowConfirm(false)}>
              Manter meu Pro
           </Button>
        </div>
      </div>
    )
  }

  return (
    <Button variant="ghost" className="w-full text-red-500 hover:bg-red-50" onClick={() => setShowConfirm(true)}>
       Cancelar Assinatura
    </Button>
  )
}
