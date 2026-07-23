import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { createServerSupabaseClient } from '@/lib/supabase'

export async function POST(req: Request) {
  const body = await req.text()
  const signature = (await headers()).get('stripe-signature') as string

  let event

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET || ''
    )
  } catch (error: any) {
    console.error(`[Stripe Webhook Error]: ${error.message}`)
    return NextResponse.json({ error: error.message }, { status: 400 })
  }

  // Handle successful payout/checkout
  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as any
    const userId = session.metadata.userId

    if (userId) {
      const supabase = createServerSupabaseClient()
      
      if (session.metadata?.tipo === 'dominio_extra') {
        // Obter quantidade atual e incrementar
        const { data: user } = await supabase
          .from('usuarios')
          .select('dominios_extras_comprados')
          .eq('id', userId)
          .single() as any

        const currentExtras = user?.dominios_extras_comprados || 0

        await supabase
          .from('usuarios')
          .update({ dominios_extras_comprados: currentExtras + 1 } as any)
          .eq('id', userId)

        console.log(`[Stripe Webhook] Domínio extra adicionado para o usuário: ${userId}`)
      } else {
        // Assinatura PRO normal (Starter, Pro, Scale)
        const selectedPlano = session.metadata?.plano || 'pro'
        
        // Mapeamento de planos para UUIDs no banco de dados (tabela planos)
        const planIds: Record<string, string> = {
          starter: '39010205-6a43-4841-83a5-44b36aa9d7f4',
          pro: 'd17acbca-38e8-4c9e-8788-f594679dd3c3',
          scale: 'b087b2c1-dc19-49bb-96ec-efe3665fa29d'
        }

        const planUuid = planIds[selectedPlano] || planIds.pro
        const proExpiresAt = new Date()
        proExpiresAt.setDate(proExpiresAt.getDate() + 30)

        // 1. Atualiza o plano e expiração do usuário
        await supabase
          .from('usuarios')
          .update({ 
            plano: 'pro',
            pro_expires_at: proExpiresAt.toISOString(),
            trial_expires_at: null,
            cancela_ao_final: false
          })
          .eq('id', userId)

        // 2. Atualiza o plano_id na agência do usuário para atualizar os limites
        const { data: userData } = await supabase
          .from('usuarios')
          .select('agencia_id')
          .eq('id', userId)
          .single() as any

        if (userData?.agencia_id) {
          await supabase
            .from('agencias')
            .update({ plano_id: planUuid })
            .eq('id', userData.agencia_id)
          console.log(`[Stripe Webhook] Plano da agência ${userData.agencia_id} atualizado para ${selectedPlano} (${planUuid})`)
        }

        console.log(`[Stripe Webhook] Plano atualizado para o usuário: ${userId}`)
        
        // Notificação (Fire-and-forget)
        const customerName = session.customer_details?.name || 'Cliente'
        const customerEmail = session.customer_details?.email || 'N/A'
        const amount = session.amount_total ? `R$ ${(session.amount_total / 100).toFixed(2).replace('.', ',')}` : 'PRO'
        
        import('@/lib/notifications').then(n => {
          n.enviarEmailAdminNovoPlano(customerName, customerEmail, amount)
        }).catch(e => console.error('[NOTIFICACOES] Erro ao disparar nova assinatura:', e))
      }
    }
  }

  return NextResponse.json({ received: true })
}
