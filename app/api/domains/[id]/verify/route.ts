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

    // Se foi criado via Cloudflare SaaS, valida consultando a API da Cloudflare
    if (dominio.cf_custom_hostname_id) {
      const cfToken = process.env.CLOUDFLARE_API_TOKEN
      const cfZoneId = process.env.CLOUDFLARE_ZONE_ID

      if (!cfToken || !cfZoneId) {
        return NextResponse.json({ mensagem: 'Cloudflare SaaS não configurado' }, { status: 500 })
      }

      const cfRes = await fetch(`https://api.cloudflare.com/client/v4/zones/${cfZoneId}/custom_hostnames/${dominio.cf_custom_hostname_id}`, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${cfToken}`,
          'Content-Type': 'application/json'
        }
      })

      const cfData = await cfRes.json()

      if (!cfData.success || !cfData.result) {
        return NextResponse.json({ mensagem: 'Erro ao consultar status na Cloudflare' }, { status: 500 })
      }

      const status = cfData.result.status
      if (status !== 'active') {
        return NextResponse.json(
          {
            mensagem: `O domínio ainda não está ativo na Cloudflare. Status atual: ${status}. Verifique se adicionou o CNAME e aguarde a propagação.`,
            verified: false,
            cf_status: status,
            token: dominio.ownership_verification || dominio.verification_token
          },
          { status: 400 }
        )
      }
    } else {
      // Fallback para domínios antigos (legacy) que não têm cf_custom_hostname_id
      const partes = dominio.domain.split('.')
      let tokenEncontrado = false
      let erroDNS = ''

      for (let i = 0; i <= partes.length - 2; i++) {
        const dominioAtual = partes.slice(i).join('.')
        try {
          const txtRecords = await dns.resolveTxt(dominioAtual)
          const todosOsRegistros = txtRecords.flat()
          if (todosOsRegistros.some((registro) => registro === dominio.verification_token)) {
            tokenEncontrado = true
            break
          }
        } catch (err: any) {
          if (i === 0) erroDNS = 'Não foi possível consultar o DNS.'
          continue
        }
      }

      if (!tokenEncontrado) {
        return NextResponse.json(
          {
            mensagem: erroDNS || `Registro TXT não encontrado.`,
            token: dominio.verification_token,
            verified: false,
          },
          { status: 400 }
        )
      }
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
