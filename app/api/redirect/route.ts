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
  // Normaliza o host: remove www. para consistência com o cadastro no banco
  const host = (request.headers.get('x-custom-domain') || '').toLowerCase().replace(/^www\./, '')
  const slug = request.nextUrl.searchParams.get('slug') || ''

  if (!slug) {
    return NextResponse.redirect(new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url))
  }

  const supabase = createServerSupabaseClient()

  // 1. Verifica se é um domínio oficial do sistema
  const { data: systemDomain } = await (supabase
    .from('dominios_sistema' as any)
    .select('id, ativo')
    .eq('dominio', host.toLowerCase())
    .eq('ativo', true)
    .single() as any)

  let link = null
  let dominioEncontrado = null

  if (systemDomain) {
    // Busca link pelo slug AND dominio_sistema_id
    const { data: foundLink } = await supabase
      .from('links')
      .select('*, usuarios(plano, trial_expires_at, pro_expires_at)')
      .eq('slug', slug.toLowerCase())
      .eq('dominio_sistema_id', systemDomain.id)
      .eq('ativo', true)
      .single() as any
    
    link = foundLink
    dominioEncontrado = { system: true, data: systemDomain }
  }

  // 1b. Se não encontrou via dominio_sistema_id, tenta buscar pelo slug sem filtro de domínio
  //     (links criados sem domínio associado - padrão intellead.com.br)
  if (!link) {
    const { data: foundLink } = await supabase
      .from('links')
      .select('*, usuarios(plano, trial_expires_at, pro_expires_at)')
      .eq('slug', slug.toLowerCase())
      .is('dominio_sistema_id', null)
      .is('domain_id', null)
      .eq('ativo', true)
      .single() as any

    if (foundLink) {
      link = foundLink
      dominioEncontrado = { system: true, data: { id: null } }
    }
  }

  // 2. Se não encontrou via sistema, tenta via domínio customizado (Visto como legacy/específico do usuário)
  if (!link) {
    const { data: customDomain } = await (supabase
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
      .single() as any)

    if (customDomain && customDomain.verified && customDomain.usuarios) {
      const { data: foundLink } = await supabase
        .from('links')
        .select('*, usuarios(plano, trial_expires_at, pro_expires_at)')
        .eq('slug', slug.toLowerCase())
        .eq('domain_id', customDomain.id)
        .eq('ativo', true)
        .single() as any
      
      link = foundLink
      dominioEncontrado = { system: false, data: customDomain }
    }
  }

  if (!link || !link.usuarios) {
    return NextResponse.redirect(new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url))
  }

  // Verifica acesso do dono do link
  const user = link.usuarios
  const isPro = user.plano === 'pro'
  const isTrialValido = user.trial_expires_at ? new Date(user.trial_expires_at) > new Date() : false
  const temAcesso = isPro || isTrialValido

  if (!temAcesso) {
    console.warn(`[REDIRECT] Bloqueado: Plano expirado para o link ${slug} em ${host}`)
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
