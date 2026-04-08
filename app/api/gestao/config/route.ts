import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { obterSessao } from '@/lib/auth'

// GET: Lista domínios e whitelist
export async function GET() {
  try {
    const sessao = await obterSessao()
    if (!sessao || sessao.role !== 'admin') {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 403 })
    }

    const supabase = createServerSupabaseClient()

    const { data: dominios } = await (supabase
      .from('dominios_sistema' as any)
      .select('*')
      .order('data_criacao', { ascending: false }) as any)

    const { data: whitelist } = await (supabase
      .from('whitelist_pro' as any)
      .select('*')
      .order('data_criacao', { ascending: false }) as any)

    return NextResponse.json({ dominios: dominios || [], whitelist: whitelist || [] })
  } catch (error) {
    console.error('[GET /api/gestao/config]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}

// POST: Adiciona domínio ou whitelist
export async function POST(request: NextRequest) {
  try {
    const sessao = await obterSessao()
    if (!sessao || sessao.role !== 'admin') {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 403 })
    }

    const body = await request.json()
    const { type, value, label } = body // type: 'domain' | 'whitelist'

    const supabase = createServerSupabaseClient()

    if (type === 'domain') {
      const { error } = await (supabase
        .from('dominios_sistema' as any)
        .insert({ dominio: value, ativo: true }) as any)
      
      if (error) throw error
    } else if (type === 'whitelist') {
      const { error } = await (supabase
        .from('whitelist_pro' as any)
        .insert({ email: value, origem: label }) as any)
      
      if (error) throw error
    }

    return NextResponse.json({ mensagem: 'Salvo com sucesso' })
  } catch (error: any) {
    console.error('[POST /api/gestao/config]', error)
    return NextResponse.json({ 
      mensagem: error.code === '23505' ? 'Este item já está cadastrado' : 'Erro ao salvar' 
    }, { status: 400 })
  }
}

// DELETE: Remove domínio ou whitelist
export async function DELETE(request: NextRequest) {
  try {
    const sessao = await obterSessao()
    if (!sessao || sessao.role !== 'admin') {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 403 })
    }

    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const type = searchParams.get('type')

    if (!id || !type) return NextResponse.json({ mensagem: 'Parâmetros ausentes' }, { status: 400 })

    const supabase = createServerSupabaseClient()

    if (type === 'domain') {
      const { error } = await (supabase.from('dominios_sistema' as any).delete().eq('id', id) as any)
      if (error) throw error
    } else if (type === 'whitelist') {
      const { error } = await (supabase.from('whitelist_pro' as any).delete().eq('id', id) as any)
      if (error) throw error
    }

    return NextResponse.json({ mensagem: 'Removido com sucesso' })
  } catch (error) {
    console.error('[DELETE /api/gestao/config]', error)
    return NextResponse.json({ mensagem: 'Erro ao remover' }, { status: 500 })
  }
}
