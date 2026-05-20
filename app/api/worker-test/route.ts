import { NextRequest, NextResponse } from 'next/server'

export const dynamic = 'force-dynamic'

/**
 * Endpoint de diagnóstico que simula o fluxo completo do Worker
 * Uso: /api/worker-test?host=michaelbarnabe.site&slug=wpp
 */
export async function GET(request: NextRequest) {
  const t0 = Date.now()
  const { searchParams } = request.nextUrl
  const host = searchParams.get('host') || ''
  const slug = searchParams.get('slug') || ''
  const log: any[] = []

  const step = (name: string, data: any) => {
    log.push({ step: name, ms: Date.now() - t0, ...data })
  }

  step('INICIO', { host, slug })

  if (!host || !slug) {
    return NextResponse.json({ error: 'Parâmetros host e slug são obrigatórios', log })
  }

  const BASE = 'https://intellead.com.br'

  // ── PASSO 1: Simula busca de dados do link (como o Worker faz) ──
  const params = new URLSearchParams()
  params.set('host', host)
  const publicApiUrl = `${BASE}/api/public/links/${slug}?${params}`
  step('PASSO_1_URL', { url: publicApiUrl })

  let link: any = null
  try {
    const linkRes = await fetch(publicApiUrl, {
      headers: { 'X-Intellead-Host': host }
    })
    const status = linkRes.status
    const body = await linkRes.text()
    let parsed: any = null
    try { parsed = JSON.parse(body) } catch { /* */ }

    step('PASSO_1_RESPOSTA', {
      status,
      ok: linkRes.ok,
      body_preview: body.substring(0, 500),
      parsed
    })

    if (!linkRes.ok) {
      step('PASSO_1_ERRO', { mensagem: `API retornou ${status} - link não encontrado ou erro` })
      return NextResponse.json({
        resultado: 'ERRO_LINK_NAO_ENCONTRADO',
        worker_faria: `Response.redirect("${BASE}/?link=nao-encontrado", 302)`,
        log
      })
    }
    link = parsed
  } catch (e: any) {
    step('PASSO_1_EXCEPTION', { error: e.message })
    return NextResponse.json({ resultado: 'ERRO_EXCECAO_API', log })
  }

  // ── PASSO 2: Decide o que fazer com o link ──
  step('PASSO_2_LINK', {
    nome: link?.nome_link,
    captura_leads: link?.captura_leads,
    numero_whatsapp: link?.numero_whatsapp,
    mensagem: link?.mensagem,
    dominio_id: link?.dominio_id
  })

  if (link?.captura_leads) {
    const capUrl = `${BASE}/c/${slug}?host=${encodeURIComponent(host)}`
    step('PASSO_2_DECISAO', {
      acao: 'PROXY_PAGINA_CAPTURA',
      descricao: 'captura_leads=true: Worker serve HTML da página de captura',
      url_que_seria_proxied: capUrl
    })

    // Testa se a página de captura responde
    try {
      const capRes = await fetch(capUrl, {
        headers: { 'X-Intellead-Host': host }
      })
      step('PASSO_2_CAPTURA_STATUS', {
        status: capRes.status,
        content_type: capRes.headers.get('content-type'),
        ok: capRes.ok
      })
    } catch (e: any) {
      step('PASSO_2_CAPTURA_ERRO', { error: e.message })
    }
  } else {
    const waUrl = `https://wa.me/${link?.numero_whatsapp}?text=${encodeURIComponent(link?.mensagem || '')}`
    step('PASSO_2_DECISAO', {
      acao: 'REDIRECT_WHATSAPP',
      descricao: 'captura_leads=false: Worker faz Response.redirect() para WhatsApp',
      wa_url: waUrl
    })
  }

  // ── PASSO 3: Simula o analytics (fire & forget) ──
  const analyticsUrl = `${BASE}/api/redirect?slug=${slug}&host=${encodeURIComponent(host)}`
  step('PASSO_3_ANALYTICS_URL', { url: analyticsUrl })
  try {
    const analyticsRes = await fetch(analyticsUrl, {
      redirect: 'manual',
      headers: { 'X-Intellead-Host': host }
    })
    step('PASSO_3_ANALYTICS_RESPOSTA', {
      status: analyticsRes.status,
      type: analyticsRes.type,
      location: analyticsRes.headers.get('location'),
      ok: analyticsRes.ok
    })
  } catch (e: any) {
    step('PASSO_3_ANALYTICS_ERRO', { error: e.message })
  }

  // ── PASSO 4: Testa acesso direto ao middleware (como o Worker faria via proxy) ──
  const middlewareUrl = `${BASE}/${slug}`
  step('PASSO_4_MIDDLEWARE_URL', { url: middlewareUrl })
  try {
    const mwRes = await fetch(middlewareUrl, {
      redirect: 'manual',
      headers: {
        'X-Intellead-Host': host,
        'Accept': 'text/html,application/xhtml+xml'
      }
    })
    step('PASSO_4_MIDDLEWARE_RESPOSTA', {
      status: mwRes.status,
      type: mwRes.type,
      location: mwRes.headers.get('location'),
      'content-type': mwRes.headers.get('content-type')
    })
  } catch (e: any) {
    step('PASSO_4_MIDDLEWARE_ERRO', { error: e.message })
  }

  return NextResponse.json({
    resultado: 'DIAGNOSTICO_COMPLETO',
    total_ms: Date.now() - t0,
    link_encontrado: !!link,
    acao_worker: link?.captura_leads ? 'PROXY_CAPTURA' : 'REDIRECT_WHATSAPP',
    log
  }, { status: 200 })
}
