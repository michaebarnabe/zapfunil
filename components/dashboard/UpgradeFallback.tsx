'use client'

import { useEffect } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { toast } from 'sonner'

export function UpgradeFallback() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const sucesso = searchParams.get('sucesso') === 'true'

  useEffect(() => {
    if (sucesso) {
      // Pequeno delay para garantir que o banco processou algo se houver webhook concorrente
      const timer = setTimeout(async () => {
        try {
          const res = await fetch('/api/auth/upgrade', { method: 'POST' })
          if (res.ok) {
            toast.success('Assinatura ativada com sucesso!')
            // Limpa o parâmetro da URL para não ficar ativando toda hora no refresh
            router.replace('/dashboard/plano')
            router.refresh()
          }
        } catch (e) {
          console.error('Erro na ativação de fallback')
        }
      }, 1500)

      return () => clearTimeout(timer)
    }
  }, [sucesso, router])

  return null
}
