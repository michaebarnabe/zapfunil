import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { gerarUrlWhatsApp } from '@/lib/utils'
import { calcularScore, detectarDevice } from '@/lib/analytics/intention-score'

export const dynamic = 'force-dynamic'

/**
 * ROTA DE REDIRECIONAMENTO PARA DOMÍNIOS CUSTOM
 *
 * Chamada pelo middleware quando o host não é o domínio padrão da app.
 * Recebe o slug via query param e o domínio custom via header X-Custom-Domain.
 *
 * Fluxo:
 * 1. Lê X-Custom-Domain + slug
 * 2. Busca no banco o domínio verificado
 * 3. Busca o link pelo slug + domain_id
 * 4. Registra clique + redireciona para WhatsApp
 */
export async function GET(request: NextRequest) {
  const host = request.headers.get('x-custom-domain') || ''
  const slug = request.nextUrl.searchParams.get('slug') || ''

  if (!host || !slug) {
    return NextResponse.redirect(new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url))
  }

  const supabase = createServerSupabaseClient()

  // Busca domínio verificado e status do plano do usuário
  const { data: dominio } = await supabase
    .from('domains')
    .select(`
      id, 
      verified,
      user_id,
      usuarios (
        plano,
        trial_expires_at,
        pro_expires_at
      )
    `)
    .eq('domain', host.toLowerCase())
    .single() as any

  if (!dominio || !dominio.verified || !dominio.usuarios) {
    return NextResponse.redirect(new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url))
  }

  // Verifica se o plano do dono do domínio está ativo
  const user = dominio.usuarios
  const isPro = user.plano === 'pro'
  const isTrialValido = user.trial_expires_at ? new Date(user.trial_expires_at) > new Date() : false
  const temAcesso = isPro || isTrialValido

  if (!temAcesso) {
    console.warn(`[REDIRECT] Bloqueado: Plano expirado para o domínio ${host}`)
    return NextResponse.redirect(new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url))
  }

  // Busca link pelo slug + domain_id
  const { data: link, error } = await supabase
    .from('links')
    .select('*')
    .eq('slug', slug.toLowerCase())
    .eq('ativo', true)
    .eq('domain_id', dominio.id)
    .single()

  if (error || !link) {
    return NextResponse.redirect(new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url))
  }

  // Analytics — mesma lógica do [slug]/route.ts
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
      if (err) console.error('[REDIRECT CUSTOM] Erro ao registrar clique:', err)
    })

  const whatsappUrl = gerarUrlWhatsApp(link.numero_whatsapp, link.mensagem)
  return NextResponse.redirect(whatsappUrl, { status: 302 })
}
