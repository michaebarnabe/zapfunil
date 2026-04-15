import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { gerarUrlWhatsApp } from '@/lib/utils'
import { calcularScore, detectarDevice } from '@/lib/analytics/intention-score'
import { getCurrentDateBRT } from '@/lib/auth'

export const dynamic = 'force-dynamic'

/**
 * ROTA DE REDIRECIONAMENTO DE LINKS
 *
 * Chamada pelo middleware quando o usuário acessa um slug.
 * Busca o link pelo slug, verifica o plano e redireciona para WhatsApp.
 */
export async function GET(request: NextRequest) {
  const slug = request.nextUrl.searchParams.get('slug') || ''

  if (!slug) {
    return NextResponse.redirect(new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url))
  }

  const supabase = createServerSupabaseClient()

  // Busca o link pelo slug (sem filtro de domínio - sistema usa somente intellead.com.br)
  const { data: link } = await supabase
    .from('links')
    .select('*, usuarios(plano, trial_expires_at, pro_expires_at)')
    .eq('slug', slug.toLowerCase())
    .eq('ativo', true)
    .single() as any

  if (!link || !link.usuarios) {
    return NextResponse.redirect(new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url))
  }

  // Verifica acesso do dono do link
  const user = link.usuarios
  const isPro = user.plano === 'pro'
  const isTrialValido = user.trial_expires_at ? new Date(user.trial_expires_at) > getCurrentDateBRT() : false
  const temAcesso = isPro || isTrialValido

  if (!temAcesso) {
    console.warn(`[REDIRECT] Bloqueado: Plano expirado para o link ${slug}`)
    return NextResponse.redirect(new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url))
  }

  // Analytics
  const realReferrer = request.headers.get('referer') || null
  const searchParams = request.nextUrl.searchParams
  const utmSource = searchParams.get('utm_source') || searchParams.get('src')
  let referrer = realReferrer
  if (utmSource) referrer = `internal:${utmSource.toLowerCase()}`

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
              request.headers.get('x-real-ip') ||
              null
  const userAgent = request.headers.get('user-agent') || null
  const device_type = detectarDevice(userAgent)
  const { score: intention_score } = calcularScore({ deviceType: device_type, cliquesIpCount: 1 })

  // Fire-and-forget
  supabase
    .from('cliques')
    .insert({ link_id: link.id, referrer, ip, user_agent: userAgent, device_type, intention_score })
    .then(({ error: err }) => {
      if (err) console.error('[REDIRECT] Erro ao registrar clique:', err)
    })

  const whatsappUrl = gerarUrlWhatsApp(link.numero_whatsapp, link.mensagem)
  return NextResponse.redirect(whatsappUrl, { status: 302 })
}
