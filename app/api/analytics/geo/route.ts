import { NextRequest, NextResponse } from 'next/server'
import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const sessao = await obterSessao()
  if (!sessao) return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })

  const searchParams = request.nextUrl.searchParams
  const linkId = searchParams.get('link_id')

  if (!linkId) return NextResponse.json({ error: 'link_id é obrigatório' }, { status: 400 })

  const supabase = createServerSupabaseClient()

  // Buscar cidades
  const { data: cidades } = await supabase
    .from('cliques')
    .select('cidade')
    .eq('link_id', linkId)
    .not('cidade', 'is', null)

  // Buscar estados
  const { data: estados } = await supabase
    .from('cliques')
    .select('estado')
    .eq('link_id', linkId)
    .not('estado', 'is', null)

  // Agregação manual (JS) para manter o MVP simples e rápido sem RPC
  const aggCidades = (cidades as any[] || []).reduce((acc: Record<string, number>, curr) => {
    acc[curr.cidade] = (acc[curr.cidade] || 0) + 1
    return acc
  }, {})

  const aggEstados = (estados as any[] || []).reduce((acc: Record<string, number>, curr) => {
    acc[curr.estado] = (acc[curr.estado] || 0) + 1
    return acc
  }, {})

  // Converter para arrays ordenados
  const topCidades = Object.entries(aggCidades)
    .map(([nome, count]) => ({ nome, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  const topEstados = Object.entries(aggEstados)
    .map(([nome, count]) => ({ nome, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5)

  return NextResponse.json({
    topCidades,
    topEstados,
    total: cidades?.length || 0
  })
}
