import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { obterSessao } from '@/lib/auth'

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const sessao = await obterSessao()
    if (!sessao || !sessao.agencia_id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const supabase = createServerSupabaseClient()
    
    const { error } = await supabase
      .from('clientes')
      .delete()
      .eq('id', id)
      .eq('agencia_id', sessao.agencia_id) // Segurança extra

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params
    const sessao = await obterSessao()
    if (!sessao || !sessao.agencia_id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await req.json()
    const supabase = createServerSupabaseClient()
    
    // Importa o utilitário dinamicamente para evitar erro de inicialização
    const { normalizarSlug } = await import('@/lib/utils')

    const { data, error } = await supabase
      .from('clientes')
      .update({ 
        nome: body.nome, 
        email: body.email || null,
        slug_dominio: normalizarSlug(body.nome),
        status: body.status 
      })
      .eq('id', id)
      .eq('agencia_id', sessao.agencia_id) // Segurança extra
      .select()
      .single()

    if (error) throw error

    return NextResponse.json({ cliente: data })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
