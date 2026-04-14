import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { identificarOrigem } from '@/lib/utils'

export const dynamic = 'force-dynamic'

/**
 * Retorna TODOS os dados necessários para o relatório público de um link
 */
export async function GET(
  request: NextRequest,
) {
  try {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get('token')

    if (!token) {
      return NextResponse.json({ mensagem: 'Token inválido' }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    // 1. Busca o link e verifica se o token é válido
    const { data: link, error: linkError } = await supabase
      .from('links')
      .select('id, nome_link, slug, numero_whatsapp, mensagem, data_criacao')
      .eq('report_token', token)
      .single()

    if (linkError || !link) {
      return NextResponse.json({ mensagem: 'Relatório não encontrado' }, { status: 404 })
    }

    // 2. Busca todos os cliques deste link para processar os analytics
    const { data: cliques, error: cliquesError } = await supabase
      .from('cliques')
      .select('*')
      .eq('link_id', link.id)

    if (cliquesError) throw cliquesError

    // 3. Processamento de Dados (Analytics Engine)
    
    // 3.1 GERAL
    const totalCliques = cliques.length
    const visitantesUnicos = new Set(cliques.map(c => c.ip)).size

    // 3.2 UTMs
    const utmStats: Record<string, any> = {}
    cliques.forEach(c => {
      const key = `${c.utm_source || '(direto)'}|${c.utm_campaign || '(sem campanha)'}`
      if (!utmStats[key]) utmStats[key] = { source: c.utm_source || '(direto)', campaign: c.utm_campaign || '(sem campanha)', total: 0, scoreSum: 0 }
      utmStats[key].total++
      utmStats[key].scoreSum += (c.intention_score || 0)
    })
    const utms = Object.values(utmStats).map((s: any) => ({
      ...s,
      avgScore: Math.round(s.scoreSum / s.total)
    })).sort((a, b) => b.total - a.total)

    // 3.3 CANAIS (Referrers)
    const canaisCont: Record<string, number> = {}
    cliques.forEach(c => {
      const canal = identificarOrigem(c.referrer)
      canaisCont[canal] = (canaisCont[canal] || 0) + 1
    })

    // 3.4 GEO
    const geoCont: Record<string, number> = {}
    cliques.forEach(c => {
      const loc = c.cidade && c.estado ? `${c.cidade}, ${c.estado}` : 'Outros'
      geoCont[loc] = (geoCont[loc] || 0) + 1
    })

    // 3.5 SCORE (Intenção)
    let scoreSum = 0
    cliques.forEach(c => { scoreSum += (c.intention_score || 0) })
    const avgScore = totalCliques > 0 ? Math.round(scoreSum / totalCliques) : 0

    return NextResponse.json({
      link,
      stats: {
        totalCliques,
        visitantesUnicos,
        avgScore,
        utms,
        canais: canaisCont,
        geo: geoCont,
        cliques: cliques.slice(0, 50) // Amostra dos últimos cliques
      }
    })

  } catch (error) {
    console.error('[PUBLIC REPORT API]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}
