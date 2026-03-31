'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { AlertCircle } from 'lucide-react'

interface BotaoCancelarPlanoProps {
  totalLinks: number // Mantido por compatibilidade de tipos, mas ignorado
}

export function BotaoCancelarPlano({ }: BotaoCancelarPlanoProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  async function handleCancelar() {
    setLoading(true)
    try {
      const resp = await fetch('/api/auth/cancelar', { method: 'POST' })
      if (!resp.ok) throw new Error()
      
      router.refresh() // Atualiza UI com novo status de cancelamento agendado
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
            <h4 className="font-bold text-red-900">Confirmar cancelamento?</h4>
            <p className="text-sm text-red-700 leading-relaxed">
              Ao confirmar, sua assinatura não será renovada no próximo ciclo. 
              <br /><br />
              <span className="font-bold text-red-900">Importante:</span> Você continuará com acesso total a todas as ferramentas PRO até o final do período de 30 dias já pago.
            </p>
          </div>
        </div>
        <div className="flex gap-2">
           <Button variant="ghost" className="bg-white border-red-200 text-red-500 hover:bg-red-100" onClick={handleCancelar} loading={loading}>
              Sim, confirmar cancelamento
           </Button>
           <Button variant="secondary" onClick={() => setShowConfirm(false)}>
              Não, manter meu Pro
           </Button>
        </div>
      </div>
    )
  }

  return (
    <Button variant="ghost" className="w-full text-red-500 hover:bg-red-50 border border-red-100 mt-4 h-12 rounded-2xl" onClick={() => setShowConfirm(true)}>
       Cancelar Assinatura PRO
    </Button>
  )
}
