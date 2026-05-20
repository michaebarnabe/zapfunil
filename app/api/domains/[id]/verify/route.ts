import { NextRequest, NextResponse } from 'next/server'
import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { promises as dns } from 'dns'

// POST /api/domains/[id]/verify — verifica propriedade via DNS TXT
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessao = await obterSessao()
    if (!sessao) {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 401 })
    }

    const { id } = await params
    const supabase = createServerSupabaseClient()

    // Busca domínio e verifica ownership
    const { data: dominio } = await supabase
      .from('domains')
      .select('*')
      .eq('id', id)
      .single()

    if (!dominio) {
      return NextResponse.json({ mensagem: 'Domínio não encontrado' }, { status: 404 })
    }

    if (dominio.user_id !== sessao.userId) {
      return NextResponse.json({ mensagem: 'Acesso negado' }, { status: 403 })
    }

    if (dominio.verified) {
      return NextResponse.json({ mensagem: 'Domínio já está verificado', verified: true })
    }

    // Se foi criado via Vercel API (novo formato) ou Cloudflare
    const vercelToken = process.env.VERCEL_API_TOKEN
    const vercelProjectId = process.env.VERCEL_PROJECT_ID
    const vercelTeamId = process.env.VERCEL_TEAM_ID

    if (!vercelToken || !vercelProjectId) {
      return NextResponse.json({ mensagem: 'Vercel API não configurada' }, { status: 500 })
    }

    // Primeiro mandamos a Vercel forçar uma verificação do domínio
    let verifyUrl = `https://api.vercel.com/v9/projects/${vercelProjectId}/domains/${dominio.domain}/verify`
    if (vercelTeamId) verifyUrl += `?teamId=${vercelTeamId}`

    await fetch(verifyUrl, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${vercelToken}`,
      }
    })

    // Depois consultamos o status atualizado
    let getUrl = `https://api.vercel.com/v9/projects/${vercelProjectId}/domains/${dominio.domain}`
    if (vercelTeamId) getUrl += `?teamId=${vercelTeamId}`

    const vercelRes = await fetch(getUrl, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${vercelToken}`
      }
    })

    const vercelData = await vercelRes.json()

    if (!vercelRes.ok) {
      return NextResponse.json({ mensagem: 'Erro ao consultar status na Vercel', error: vercelData }, { status: 500 })
    }

    const isVerified = vercelData.verified === true

    if (!isVerified) {
      let tokenTxt = dominio.ownership_verification
      
      // Se houver desafio atualizado na resposta da Vercel, pegamos ele
      if (Array.isArray(vercelData.verification)) {
        const txtChallenge = vercelData.verification.find((v: any) => v.type === 'TXT')
        if (txtChallenge) {
          tokenTxt = `${txtChallenge.domain} -> ${txtChallenge.value}`
          
          // Atualiza o token no banco de dados para a interface mostrar o mais recente
          await supabase
            .from('domains')
            .update({ ownership_verification: tokenTxt })
            .eq('id', id)
        }
      }

      return NextResponse.json(
        {
          mensagem: `O domínio ainda não está verificado na Vercel. Verifique se configurou o CNAME (ou A Record) corretamente e aguarde a propagação do DNS.`,
          verified: false,
          token: tokenTxt
        },
        { status: 400 }
      )
    }

    // Token encontrado — marca como verificado
    const { error } = await supabase
      .from('domains')
      .update({ verified: true })
      .eq('id', id)

    if (error) throw error

    return NextResponse.json({
      mensagem: 'Domínio verificado com sucesso! Já pode usá-lo nos seus links.',
      verified: true,
    })
  } catch (error) {
    console.error('[POST /api/domains/[id]/verify]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}
