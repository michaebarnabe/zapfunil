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

    // Tenta consultar registros TXT no domínio atual e em seus pais (apex)
    const partes = dominio.domain.split('.')
    let tokenEncontrado = false
    let erroDNS = ''

    // Tenta validar no domínio completo e vai subindo até o apex (ex: zap.exemplo.com -> exemplo.com)
    // Paramos quando sobrarem apenas 2 partes (exemplo.com) ou menos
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
        // Se falhar a consulta inicial do domínio completo, guardamos o erro
        if (i === 0) erroDNS = 'Não foi possível consultar o DNS para este domínio. Verifique se ele existe.'
        continue
      }
    }

    if (!tokenEncontrado) {
      return NextResponse.json(
        {
          mensagem: erroDNS || `Registro TXT não encontrado. Verifique se adicionou o token no local correto (seja no subdomínio ou na raiz @).`,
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
