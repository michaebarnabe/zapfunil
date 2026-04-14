import { NextRequest, NextResponse } from 'next/server'
import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'

export const dynamic = 'force-dynamic'

/**
 * Retorna estatísticas agrupadas por UTMs para um link específico
 */
export async function GET(request: NextRequest) {
  try {
    const sessao = await obterSessao()
    if (!sessao) return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 401 })

    const { searchParams } = new URL(request.url)
    const linkId = searchParams.get('linkId')
    
    if (!linkId) {
      return NextResponse.json({ mensagem: 'linkId é obrigatório' }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    // Busca todos os cliques do link com UTMs e Score
    const { data: cliques, error } = await supabase
      .from('cliques')
      .select('utm_source, utm_campaign, intention_score')
      .eq('link_id', linkId)

    if (error) throw error

    // Agrupar dados
    const stats: Record<string, { total: number; scoreSum: number; source: string; campaign: string }> = {}

    cliques.forEach(clique => {
      const source = clique.utm_source || '(sem origem)'
      const campaign = clique.utm_campaign || '(sem campanha)'
      const key = `${source}|${campaign}`

      if (!stats[key]) {
        stats[key] = { total: 0, scoreSum: 0, source, campaign }
      }

      stats[key].total += 1
      stats[key].scoreSum += clique.intention_score || 0
    })

    const result = Object.values(stats)
      .map(s => ({
        source: s.source,
        campaign: s.campaign,
        total: s.total,
        avgScore: Math.round(s.scoreSum / s.total)
      }))
      .sort((a, b) => b.total - a.total)

    return NextResponse.json({ utms: result })
  } catch (error) {
    console.error('[GET /api/analytics/utms]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}
