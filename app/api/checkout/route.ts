import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { obterSessao } from '@/lib/auth'

export async function GET(req: Request) {
  try {
    const sessao = await obterSessao()
    if (!sessao) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const { searchParams } = new URL(req.url)
    const plano = searchParams.get('plano') || 'pro'

    // Dados reais de planos mapeados para centavos de real BRL
    const planosData: Record<string, { nome: string; preco: number }> = {
      starter: { nome: 'INTEL LEAD - Plano Starter', preco: 3990 },
      pro: { nome: 'INTEL LEAD - Plano Pro', preco: 6990 },
      scale: { nome: 'INTEL LEAD - Plano Scale', preco: 19790 }
    }

    const planoInfo = planosData[plano] || planosData.pro
    
    // Detecta URL dinamicamente se não houver env
    const host = req.headers.get('host') || ''
    const protocol = host.includes('localhost') ? 'http' : 'https'
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || `${protocol}://${host}`

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'brl',
            product_data: {
              name: planoInfo.nome,
              description: `Acesso completo ilimitado — ${planoInfo.nome}`,
            },
            unit_amount: planoInfo.preco,
          },
          quantity: 1,
        },
      ],
      mode: 'payment', // Usando mode payment para simplificar a simulação inicial, depois mudar para subscription
      success_url: `${appUrl}/dashboard/plano?sucesso=true`,
      cancel_url: `${appUrl}/dashboard/plano`,
      customer_email: sessao.email,
      metadata: {
        userId: sessao.userId,
        plano: plano
      },
    })

    return NextResponse.json({ url: session.url })
  } catch (error: any) {
    console.error('[Stripe Checkout Error]:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
