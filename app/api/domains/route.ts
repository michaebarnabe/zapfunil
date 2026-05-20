import { NextRequest, NextResponse } from 'next/server'
import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { randomUUID } from 'crypto'



// GET /api/domains — lista domínios do usuário
export async function GET() {
  try {
    const sessao = await obterSessao()
    if (!sessao) {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 401 })
    }

    const supabase = createServerSupabaseClient()
    const { data, error } = await supabase
      .from('domains')
      .select('*')
      .eq('user_id', sessao.userId)
      .order('created_at', { ascending: false })

    if (error) throw error

    return NextResponse.json({ domains: data })
  } catch (error) {
    console.error('[GET /api/domains]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}

// POST /api/domains — adiciona novo domínio (PRO only)
export async function POST(request: NextRequest) {
  try {
    const sessao = await obterSessao()
    if (!sessao) {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 401 })
    }

    if (sessao.plano !== 'pro') {
      return NextResponse.json(
        { mensagem: 'Recurso exclusivo do plano PRO. Faça upgrade para usar domínios personalizados.' },
        { status: 403 }
      )
    }

    const body = await request.json()
    const domain = (body.domain || '').toLowerCase().trim()

    // Validação básica do domínio
    const dominioRegex = /^([a-z0-9-]+\.)+[a-z]{2,}$/
    if (!domain || !dominioRegex.test(domain)) {
      return NextResponse.json(
        { mensagem: 'Domínio inválido. Use o formato: link.seudominio.com' },
        { status: 400 }
      )
    }

    const supabase = createServerSupabaseClient()

    // Busca dados do usuário para verificar limites de domínios
    const { data: userData } = await supabase
      .from('usuarios')
      .select('dominios_extras_comprados')
      .eq('id', sessao.userId)
      .single() as any

    const limiteTotal = 1 + (userData?.dominios_extras_comprados || 0)

    const { count } = await supabase
      .from('domains')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', sessao.userId)

    if ((count || 0) >= limiteTotal) {
      return NextResponse.json(
        { mensagem: `Você atingiu o limite de ${limiteTotal} domínio(s). Adquira um pacote extra para continuar.` },
        { status: 403 }
      )
    }

    // Verifica se domínio já existe (qualquer usuário)
    const { data: dominioExistente } = await supabase
      .from('domains')
      .select('id')
      .eq('domain', domain)
      .single()

    if (dominioExistente) {
      return NextResponse.json(
        { mensagem: 'Esse domínio já está registrado na INTEL LEAD.' },
        { status: 409 }
      )
    }

    // Integração com Cloudflare for SaaS
    const cfToken = process.env.CLOUDFLARE_API_TOKEN
    const cfZoneId = process.env.CLOUDFLARE_ZONE_ID

    if (!cfToken || !cfZoneId) {
      console.error('[POST /api/domains] Cloudflare SaaS não configurado nas variáveis de ambiente')
      return NextResponse.json({ mensagem: 'Erro de configuração do servidor.' }, { status: 500 })
    }

    const cfRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${cfZoneId}/custom_hostnames`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${cfToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        hostname: domain,
        ssl: {
          method: 'http',
          type: 'dv'
        }
      })
    })

    const cfData = await cfRes.json()

    if (!cfData.success) {
      console.error('[POST /api/domains] Erro da Cloudflare:', cfData.errors)
      return NextResponse.json({ mensagem: 'Erro ao registrar domínio na infraestrutura.' }, { status: 500 })
    }

    const cfCustomHostnameId = cfData.result.id
    
    // A Cloudflare retorna os dados de ownership_verification. Se usar método HTTP, o validation é por CNAME ou TXT fallback.
    // Vamos salvar a string formatada para exibir pro usuário se necessário.
    let ownershipText = null
    if (cfData.result.ownership_verification) {
      ownershipText = `${cfData.result.ownership_verification.name} -> ${cfData.result.ownership_verification.value}`
    }

    const { data: novoDominio, error } = await supabase
      .from('domains')
      .insert({
        user_id: sessao.userId,
        domain,
        verified: false,
        verification_token: `legacy-saas`, // mantido para compatibilidade do schema antigo
        cf_custom_hostname_id: cfCustomHostnameId,
        ownership_verification: ownershipText
      })
      .select()
      .single()

    if (error || !novoDominio) {
      console.error('[POST /api/domains] Erro:', error)
      return NextResponse.json({ mensagem: 'Erro ao adicionar domínio' }, { status: 500 })
    }

    return NextResponse.json(novoDominio, { status: 201 })
  } catch (error) {
    console.error('[POST /api/domains]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}
