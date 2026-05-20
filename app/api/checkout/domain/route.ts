import { NextResponse } from 'next/server'
import { stripe } from '@/lib/stripe'
import { obterSessao } from '@/lib/auth'

export async function POST(req: Request) {
  try {
    const sessao = await obterSessao()
    if (!sessao) {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 401 })
    }

    const host = req.headers.get('host') || ''
    const protocol = host.includes('localhost') ? 'http' : 'https'
    const appUrl = process.env.NEXT_PUBLIC_APP_URL || `${protocol}://${host}`

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card', 'pix'],
      line_items: [
        {
          price_data: {
            currency: 'brl',
            product_data: {
              name: 'Domínio Personalizado Extra',
              description: 'Acesso a 1 domínio extra para usar com seus links. Inclui suporte de configuração.',
            },
            unit_amount: 2990, // R$ 29,90
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      success_url: `${appUrl}/dashboard/dominios?sucesso=dominio`,
      cancel_url: `${appUrl}/dashboard/dominios`,
      customer_email: sessao.email,
      metadata: {
        userId: sessao.userId,
        tipo: 'dominio_extra'
      },
    })

    return NextResponse.json({ url: session.url })
  } catch (error: any) {
    console.error('[Stripe Checkout Domain Error]:', error)
    return NextResponse.json({ mensagem: error.message }, { status: 500 })
  }
}
