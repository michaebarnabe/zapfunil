import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { gerarUrlWhatsApp, gerarUrlIntelLead, validarUrlRedirecionamento } from '@/lib/utils'
import { calcularScore as calcularIntentionScore, detectarDevice } from '@/lib/analytics/intention-score'
import { getCurrentDateBRT } from '@/lib/auth'
import { getVisitorData, trackVisitorEvent, generateClickToken, isBot } from '@/lib/analytics/visitor'
import { calculateBehaviorScore } from '@/lib/analytics/behavior-score'

export const dynamic = 'force-dynamic'

/**
 * ROTA DE REDIRECIONAMENTO DE LINKS
 *
 * Chamada pelo middleware quando o usuário acessa um slug.
 * Busca o link pelo slug, verifica o plano e redireciona para WhatsApp.
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const slugRaw = searchParams.get('slug') || ''
    const slug = slugRaw.toLowerCase()
    const vId = searchParams.get('v_id')

    if (!slug) {
      const targetUrl = new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url)
      const safeUrl = new URL(validarUrlRedirecionamento(targetUrl.toString(), request.url), request.url)
      return NextResponse.redirect(safeUrl)
    }

    const hostRaw = searchParams.get('host') || request.headers.get('x-intellead-host') || request.headers.get('host') || ''
    const host = hostRaw.replace(/^https?:\/\//, '').replace(/\/$/, '').toLowerCase()

    const supabase = createServerSupabaseClient()

    // Busca TODOS os links com esse slug (insensível a maiúsculas/minúsculas)
    const { data: possibleLinks, error: linkError } = await supabase
      .from('links')
      .select('*, usuarios(plano, trial_expires_at, pro_expires_at, agencia_id)')
      .ilike('slug', slug)
      .eq('ativo', true) as any

    if (linkError || !possibleLinks || possibleLinks.length === 0) {
      console.error('[REDIRECT] Erro ao buscar link ou não encontrado:', linkError)
      const targetUrl = new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url)
      const safeUrl = new URL(validarUrlRedirecionamento(targetUrl.toString(), request.url), request.url)
      return NextResponse.redirect(safeUrl)
    }

    // Isolar links baseados no host acessado
    const clienteIds = possibleLinks.map((l: any) => l.cliente_id).filter(Boolean)
    const agenciaIds = possibleLinks.map((l: any) => l.usuarios?.agencia_id).filter(Boolean)

    const { data: agencias } = await supabase.from('agencias').select('id, slug_dominio').in('id', agenciaIds)
    const { data: clientes } = await supabase.from('clientes').select('id, slug_dominio').in('id', clienteIds)
    
    const agenciaMap = new Map(agencias?.map(a => [a.id, a.slug_dominio]) || [])
    const clienteMap = new Map(clientes?.map(c => [c.id, c.slug_dominio]) || [])

    let link = null

    // Se for localhost ou domínio principal de teste, pega o primeiro para não quebrar ambiente de dev
    if (host.includes('localhost') || host.includes('vercel.app')) {
      link = possibleLinks[0]
    } else {
      for (const l of possibleLinks) {
        const cSlug = l.cliente_id ? clienteMap.get(l.cliente_id) : null
        const aSlug = l.usuarios?.agencia_id ? agenciaMap.get(l.usuarios.agencia_id) : null
        
        try {
          const generatedUrl = gerarUrlIntelLead(l.slug, cSlug, aSlug)
          const generatedHost = new URL(generatedUrl).host.toLowerCase()
          
          if (generatedHost === host) {
            link = l
            break
          }
        } catch (e) {
          console.error('[REDIRECT] Erro comparando hosts:', e)
        }
      }
    }

    if (!link || !link.usuarios) {
      console.warn(`[REDIRECT] Nenhum link encontrado para o host ${host} com o slug ${slug}`)
      const targetUrl = new URL('/?link=nao-encontrado', process.env.NEXT_PUBLIC_APP_URL || request.url)
      const safeUrl = new URL(validarUrlRedirecionamento(targetUrl.toString(), request.url), request.url)
      return NextResponse.redirect(safeUrl)
    }

    // Verifica acesso do dono do link
    const user = link.usuarios
    const isPro = user.plano === 'pro'
    const isTrialValido = user.trial_expires_at ? new Date(user.trial_expires_at) > getCurrentDateBRT() : false
    const temAcesso = isPro || isTrialValido

    if (!temAcesso) {
      const targetUrl = new URL('/?link=bloqueado', process.env.NEXT_PUBLIC_APP_URL || request.url)
      const safeUrl = new URL(validarUrlRedirecionamento(targetUrl.toString(), request.url), request.url)
      return NextResponse.redirect(safeUrl)
    }

    // Analytics
    const { ip, userAgent, fingerprint } = getVisitorData(request)
    const city = request.headers.get('x-vercel-ip-city') || null
    const state = request.headers.get('x-vercel-ip-country-region') || null
    const utmSource = searchParams.get('utm_source') || searchParams.get('src')
    const utmCampaign = searchParams.get('utm_campaign')
    
    const device_type = detectarDevice(userAgent)
    
    // Cálculo seguro de score
    let intention_score = 50
    try {
      const result = (calcularIntentionScore as any)({ deviceType: device_type, cliquesIpCount: 1 })
      intention_score = result?.score ?? 50
    } catch (e) {
      console.error('[REDIRECT] Erro ao calcular score:', e)
    }

    const isUserAgentBot = isBot(userAgent)

    if (!isUserAgentBot) {
    // 4. Tracking do Lead Inteligente (Agrupamento por Fingerprint)
    try {
      let targetSessionId = vId
      let existing: any = null

      // Tenta primeiro pelo ID do Cookie
      if (vId) {
        const { data } = await supabase
          .from('visitor_sessions' as any)
          .select('*')
          .eq('id', vId)
          .single() as any
        existing = data
      }

      // Se não achou pelo Cookie, tenta pelo Fingerprint (IP + UA)
      if (!existing) {
        const { data: fpData } = await supabase
          .from('visitor_sessions' as any)
          .select('*')
          .eq('fingerprint', fingerprint)
          .order('last_seen_at', { ascending: false })
          .limit(1) as any
        
        if (fpData && fpData.length > 0) {
          existing = fpData[0]
          targetSessionId = existing.id
        }
      }

      if (existing) {
        const now = new Date().toISOString()
        const newVisits = (existing.visits || 0) + 1
        
        const { score, classification } = calculateBehaviorScore({
          visits: newVisits,
          whatsapp_opened: true,
          first_seen_at: existing.first_seen_at,
          last_seen_at: now
        })

        await supabase
          .from('visitor_sessions' as any)
          .update({
            last_seen_at: now,
            visits: newVisits,
            device: device_type,
            source: utmSource || existing.source,
            whatsapp_opened: true,
            behavior_score: score,
            classification,
            city: city || existing.city,
            state: state || existing.state,
            fingerprint // Garante que o fingerprint esteja atualizado
          })
          .eq('id', targetSessionId)
      } else {
        const now = new Date().toISOString()
        const { score, classification } = calculateBehaviorScore({
          visits: 1,
          whatsapp_opened: true,
          first_seen_at: now,
          last_seen_at: now
        })

        await supabase
          .from('visitor_sessions' as any)
          .insert({
            id: vId,
            fingerprint,
            device: device_type,
            browser: userAgent?.substring(0, 200),
            source: utmSource,
            campaign: utmCampaign,
            visits: 1,
            whatsapp_opened: true,
            behavior_score: score,
            classification,
            city,
            state
          })
        
        targetSessionId = vId
      }

      const clickToken = generateClickToken()
      await supabase.from('click_sessions' as any).insert({
        visitor_id: targetSessionId,
        link_id: link.id,
        click_token: clickToken,
        status: 'opened'
      })

      await trackVisitorEvent({
        sessionId: targetSessionId as string,
        event: 'redirect_start',
        slug,
        metadata: { utm_source: utmSource, utm_campaign: utmCampaign }
      })
    } catch (e) {
      console.error('[REDIRECT] Erro no tracking inteligente:', e)
    }

    // 5. Registro de Clique Simples (Legado/Compatibilidade)
    try {
      const referrer = utmSource ? `internal:${utmSource.toLowerCase()}` : request.headers.get('referer')
      await supabase
        .from('cliques')
        .insert({ 
          link_id: link.id, 
          referrer, 
          ip, 
          user_agent: userAgent, 
          device_type, 
          intention_score 
        })
    } catch (err) {
      console.error('[REDIRECT] Erro ao registrar clique legado:', err)
    }
    }

    // 6. Verificação de Captura de Leads
    if (link.captura_leads) {
      const capturaUrl = new URL(`/c/${slug}`, request.url)
      request.nextUrl.searchParams.forEach((value, key) => {
        capturaUrl.searchParams.set(key, value)
      })
      if (vId) {
        capturaUrl.searchParams.set('v_id', vId)
      }
      const safeCapturaUrl = new URL(validarUrlRedirecionamento(capturaUrl.toString(), request.url), request.url)
      return NextResponse.redirect(safeCapturaUrl, { status: 302 })
    }

    // 7. Preparar Mensagem e Redirecionar
    let mensagemFinal = link.mensagem || ''
    if (link.mensagem_contexto) {
      const ref = utmSource || 'Direto'
      mensagemFinal += `\n\n[Ref: ${ref} | Score: ${intention_score}]`
    }

    const whatsappUrl = gerarUrlWhatsApp(link.numero_whatsapp, mensagemFinal)
    const safeWhatsappUrl = new URL(validarUrlRedirecionamento(whatsappUrl, request.url), request.url)
    return NextResponse.redirect(safeWhatsappUrl, { status: 302 })
  } catch (error: any) {
    console.error('[REDIRECT] Erro Crítico:', error)
    return new NextResponse(JSON.stringify({ 
      erro: 'Erro interno no redirecionamento',
      detalhes: error.message 
    }), { status: 500, headers: { 'Content-Type': 'application/json' } })
  }
}
