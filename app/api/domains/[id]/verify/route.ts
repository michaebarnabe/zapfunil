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

    // Consulta registros TXT no DNS
    let txtRecords: string[][] = []
    try {
      txtRecords = await dns.resolveTxt(dominio.domain)
    } catch {
      return NextResponse.json(
        {
          mensagem: 'Não foi possível consultar o DNS para este domínio. Verifique se o domínio existe e tente novamente.',
          verified: false,
        },
        { status: 400 }
      )
    }

    // Achata os registros e verifica se o token está presente
    const todosOsRegistros = txtRecords.flat()
    const tokenEncontrado = todosOsRegistros.some(
      (registro) => registro === dominio.verification_token
    )

    if (!tokenEncontrado) {
      return NextResponse.json(
        {
          mensagem: `Registro TXT não encontrado. Adicione o seguinte TXT no DNS do domínio "${dominio.domain}" e aguarde a propagação (pode levar até 24h):`,
          token: dominio.verification_token,
          verified: false,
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
