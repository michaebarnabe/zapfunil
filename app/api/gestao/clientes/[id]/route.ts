import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { obterSessao } from '@/lib/auth'

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessao = await obterSessao()
    if (!sessao || sessao.role !== 'admin') {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 403 })
    }

    const { id } = await params
    const body = await request.json()
    const { plano, plano_expiracao, trial_expires_at, role } = body

    const supabase = createServerSupabaseClient()

    const updateData: any = {
      plano,
      role,
      assinatura_data: plano === 'pro' ? new Date().toISOString() : null
    }

    if (plano_expiracao !== undefined) {
      updateData.plano_expiracao = plano_expiracao
    }
    if (trial_expires_at !== undefined) {
      updateData.trial_expires_at = trial_expires_at
    }

    const { error } = await supabase
      .from('usuarios')
      .update(updateData)
      .eq('id', id)

    if (error) {
      console.error('Erro ao atualizar cliente:', error)
      return NextResponse.json({ mensagem: 'Erro ao salvar alterações' }, { status: 500 })
    }

    return NextResponse.json({ mensagem: 'Cliente atualizado com sucesso' })
  } catch (error) {
    console.error('[PUT /api/gestao/clientes/[id]]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessao = await obterSessao()
    if (!sessao || sessao.role !== 'admin') {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 403 })
    }

    const { id } = await params
    const supabase = createServerSupabaseClient()

    // Não permite excluir a si mesmo
    if (id === sessao.userId) {
      return NextResponse.json({ mensagem: 'Você não pode excluir sua própria conta' }, { status: 400 })
    }

    const { error } = await supabase
      .from('usuarios')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Erro ao excluir cliente:', error)
      return NextResponse.json({ mensagem: 'Erro ao excluir conta' }, { status: 500 })
    }

    return NextResponse.json({ mensagem: 'Cliente excluído com sucesso' })
  } catch (error) {
    console.error('[DELETE /api/gestao/clientes/[id]]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}
