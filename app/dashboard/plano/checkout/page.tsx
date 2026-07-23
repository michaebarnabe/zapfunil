'use client'

import { useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Card, CardBody } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ShieldCheck, ArrowRight, CreditCard, Lock } from 'lucide-react'

export default function CheckoutPage() {
   const router = useRouter()
   const searchParams = useSearchParams()
   const plano = searchParams.get('plano') || 'pro'

   // Mapeamento dos planos locais para exibição e segurança
   const planosData: Record<string, { nome: string; preco: number }> = {
      starter: { nome: 'Plano Starter', preco: 39.90 },
      pro: { nome: 'Plano Pro', preco: 69.90 },
      scale: { nome: 'Plano Scale', preco: 197.90 }
   }

   const planoInfo = planosData[plano] || planosData.pro
   const [loading, setLoading] = useState(false)

   async function handleConfirmarPagamento() {
      setLoading(true)

      try {
         const resp = await fetch(`/api/checkout?plano=${plano}`)
         const data = await resp.json()

         if (data.url) {
            window.location.href = data.url
         } else {
            throw new Error(data.error || 'Erro ao criar sessão de checkout')
         }
      } catch (error: any) {
         alert(error.message || 'Erro ao processar pagamento.')
         setLoading(false)
      }
   }

   return (
      <div className="max-w-md mx-auto py-12 animate-fade-in">
         <div className="text-center mb-8">
            <div className="inline-flex h-16 w-16 bg-brand-50 rounded-2xl items-center justify-center text-brand-500 mb-4 shadow-inner">
               <ShieldCheck className="h-8 w-8" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">Finalizar Assinatura</h1>
            <p className="text-gray-500 mt-1">Ambiente seguro via Stripe</p>
         </div>

         <Card className="overflow-hidden border-2 border-brand-500/20">
            <div className="bg-brand-500 p-6 text-white text-center">
               <p className="text-sm font-medium opacity-80 uppercase tracking-widest">Plano Selecionado</p>
               <h2 className="text-3xl font-black">{planoInfo.nome}</h2>
               <p className="mt-2 font-bold italic">R$ {planoInfo.preco.toFixed(2).replace('.', ',')} / {(process.env.NEXT_PUBLIC_APP_URL || 'intellead.com.br').replace(/^https?:\/\//, '').replace(/\/$/, '')}</p>
            </div>

            <CardBody className="p-8 space-y-6">
               <div className="space-y-4">
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl border border-gray-100">
                     <CreditCard className="h-5 w-5 text-gray-400" />
                     <span className="text-sm font-medium text-gray-700">Checkout Seguro Stripe</span>
                  </div>
                  <div className="p-4 rounded-xl border border-gray-100 bg-white space-y-3 opacity-50 grayscale select-none pointer-events-none">
                     <div className="h-8 bg-gray-100 rounded"></div>
                     <div className="grid grid-cols-2 gap-3">
                        <div className="h-8 bg-gray-100 rounded"></div>
                        <div className="h-8 bg-gray-100 rounded"></div>
                     </div>
                  </div>
               </div>

               <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex gap-3 text-xs text-blue-700">
                  <Lock className="h-4 w-4 flex-shrink-0" />
                  <p>Você será redirecionado para o ambiente seguro da Stripe para concluir seu pagamento.</p>
               </div>

               <Button onClick={handleConfirmarPagamento} loading={loading} className="w-full h-14 text-lg font-bold">
                  Prosseguir para Pagamento
                  <ArrowRight className="h-5 w-5" />
               </Button>

               <Button variant="ghost" className="w-full" onClick={() => router.back()}>
                  Voltar
               </Button>
            </CardBody>
         </Card>

         <p className="mt-6 text-center text-xs text-gray-400">
            Ambiente Seguro 256-bit SSL
         </p>
      </div>
   )
}
