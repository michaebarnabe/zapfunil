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

    // Integração com Vercel Domains API
    const vercelToken = process.env.VERCEL_API_TOKEN
    const vercelProjectId = process.env.VERCEL_PROJECT_ID
    const vercelTeamId = process.env.VERCEL_TEAM_ID

    if (!vercelToken || !vercelProjectId) {
      console.error('[POST /api/domains] Vercel não configurada nas variáveis de ambiente')
      return NextResponse.json({ mensagem: 'Erro de configuração do servidor.' }, { status: 500 })
    }

    let url = `https://api.vercel.com/v10/projects/${vercelProjectId}/domains`
    if (vercelTeamId) {
      url += `?teamId=${vercelTeamId}`
    }

    const vercelRes = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${vercelToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name: domain })
    })

    const vercelData = await vercelRes.json()

    if (!vercelRes.ok) {
      console.error('[POST /api/domains] Erro da Vercel:', vercelData.error)
      return NextResponse.json(
        { mensagem: vercelData.error?.message || 'Erro ao registrar domínio na infraestrutura.' }, 
        { status: 500 }
      )
    }

    // A Vercel retorna a flag `verified`. Se for falso, retorna um array de `verification`.
    // Vamos salvar a string formatada do desafio TXT se houver.
    let ownershipText = null
    const isVerified = vercelData.verified === true

    if (!isVerified && Array.isArray(vercelData.verification)) {
      const txtChallenge = vercelData.verification.find((v: any) => v.type === 'TXT')
      if (txtChallenge) {
        ownershipText = `${txtChallenge.domain} -> ${txtChallenge.value}`
      }
    }

    const { data: novoDominio, error } = await supabase
      .from('domains')
      .insert({
        user_id: sessao.userId,
        domain,
        verified: isVerified,
        verification_token: `vercel-api`, 
        cf_custom_hostname_id: null,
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
