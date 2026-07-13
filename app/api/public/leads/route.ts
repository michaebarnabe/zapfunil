import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { trackVisitorEvent } from '@/lib/analytics/visitor'
import { calculateBehaviorScore } from '@/lib/analytics/behavior-score'
import { gerarUrlWhatsApp } from '@/lib/utils'
import { sendCAPIEvent } from '@/lib/analytics/capi'

export const dynamic = 'force-dynamic'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { v_id, nome, email, telefone, slug, utm_source, utm_campaign } = body

    if (!nome || !email || !telefone || !slug) {
      return NextResponse.json({ error: 'Campos obrigatórios ausentes' }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    // 1. Busca o link correspondente para obter o WhatsApp e mensagem
    const { data: link, error: linkError } = await supabase
      .from('links')
      .select('*, usuarios(plano, trial_expires_at, pro_expires_at)')
      .ilike('slug', slug)
      .eq('ativo', true)
      .single() as any

    if (linkError || !link) {
      return NextResponse.json({ error: 'Link não encontrado ou inativo' }, { status: 404 })
    }

    // 2. Busca ou cria a sessão do visitante
    let targetSessionId = v_id
    let existingSession: any = null

    if (v_id) {
      const { data } = await supabase
        .from('visitor_sessions' as any)
        .select('*')
        .eq('id', v_id)
        .single() as any
      existingSession = data
    }

    const now = new Date().toISOString()
    const rawCity = request.headers.get('x-vercel-ip-city')
    const city = rawCity ? decodeURIComponent(rawCity) : null
    const state = request.headers.get('x-vercel-ip-country-region') || null

    if (existingSession) {
      // Atualiza sessão existente com os dados de contato do lead
      const newVisits = (existingSession.visits || 0) + 1
      const { score, classification } = calculateBehaviorScore({
        visits: newVisits,
        whatsapp_opened: true,
        first_seen_at: existingSession.first_seen_at || now,
        last_seen_at: now
      })

      await supabase
        .from('visitor_sessions' as any)
        .update({
          nome,
          email,
          telefone,
          whatsapp_bound: true,
          whatsapp_opened: true,
          last_seen_at: now,
          visits: newVisits,
          behavior_score: score,
          classification,
          source: utm_source || existingSession.source,
          city: city || existingSession.city,
          state: state || existingSession.state
        })
        .eq('id', targetSessionId)
    } else {
      // Cria uma nova sessão caso não exista
      if (!targetSessionId) {
        targetSessionId = crypto.randomUUID()
      }

      const { score, classification } = calculateBehaviorScore({
        visits: 1,
        whatsapp_opened: true,
        first_seen_at: now,
        last_seen_at: now
      })

      await supabase
        .from('visitor_sessions' as any)
        .insert({
          id: targetSessionId,
          nome,
          email,
          telefone,
          whatsapp_bound: true,
          whatsapp_opened: true,
          first_seen_at: now,
          last_seen_at: now,
          visits: 1,
          behavior_score: score,
          classification,
          source: utm_source || null,
          campaign: utm_campaign || null,
          city,
          state
        })
    }

    // 3. Registra o evento de captura de lead
    await trackVisitorEvent({
      sessionId: targetSessionId,
      event: 'lead_capture',
      slug,
      metadata: { nome, email, telefone, utm_source, utm_campaign }
    })

    // Disparo Facebook CAPI
    if (link.pixel_meta_id && link.pixel_meta_token) {
      // Background fire
      sendCAPIEvent({
        pixelId: link.pixel_meta_id,
        accessToken: link.pixel_meta_token,
        eventName: 'Lead',
        eventSourceUrl: request.url,
        clientIp: request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || request.headers.get('x-real-ip') || '0.0.0.0',
        clientUserAgent: request.headers.get('user-agent') || 'Unknown'
      }).catch(err => console.error('[CAPI] Form Error', err))
    }

    // 4. Preparar mensagem inteligente do WhatsApp
    let mensagemFinal = link.mensagem || ''
    if (link.mensagem_contexto) {
      const ref = utm_source || 'Direto'
      // Calcula score final fictício/comportamental para X1
      const finalScore = existingSession ? Math.min(existingSession.behavior_score + 15, 100) : 65
      mensagemFinal += `\n\n[Ref: ${ref} | Score: ${finalScore}]`
    }

    const whatsappUrl = gerarUrlWhatsApp(link.numero_whatsapp, mensagemFinal)

    return NextResponse.json({
      success: true,
      v_id: targetSessionId,
      whatsappUrl
    })
  } catch (error: any) {
    console.error('[PUBLIC LEAD CAPTURE API] Erro:', error)
    return NextResponse.json({ error: 'Erro interno ao processar lead', detalhes: error.message }, { status: 500 })
  }
}
