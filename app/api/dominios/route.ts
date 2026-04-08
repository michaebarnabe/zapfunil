import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { obterSessao } from '@/lib/auth'

export async function GET(request: NextRequest) {
  try {
    const sessao = await obterSessao()
    if (!sessao) {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 401 })
    }

    const supabase = createServerSupabaseClient()
    const { data: dominios, error } = await supabase
      .from('dominios_sistema' as any)
      .select('*')
      .order('dominio', { ascending: true }) as any

    if (error) throw error

    return NextResponse.json({ dominios })
  } catch (error) {
    console.error('[GET /api/dominios]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}
