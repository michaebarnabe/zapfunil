/**
 * Perfil de Cliente Ideal
 *
 * Sintetiza os dados de cliques de alta intenção para construir
 * o perfil do cliente mais provável a converter.
 */

import { createServerSupabaseClient } from '@/lib/supabase'
import { getHourBRT, getDayOfWeekBRT } from '@/lib/auth'

export interface PerfilClienteIdeal {
  principal_canal: string | null
  device_mais_comum: string | null
  horario_pico_intencao: string | null    // ex: "Terças às 14h"
  score_medio: number
  total_cliques_analisados: number
  total_alta_intencao: number
  percentual_alta_intencao: number
  insights: string[]
}

const DIAS_NOME = ['domingos', 'segundas', 'terças', 'quartas', 'quintas', 'sextas', 'sábados']

function modoArray<T>(arr: T[]): T | null {
  if (arr.length === 0) return null
  const freq = new Map<string, number>()
  for (const item of arr) {
    const key = String(item)
    freq.set(key, (freq.get(key) ?? 0) + 1)
  }
  let max = 0
  let melhor: string | null = null
  for (const [key, count] of freq) {
    if (count > max) { max = count; melhor = key }
  }
  return melhor as unknown as T
}

export async function gerarPerfil(
  linkId: string,
  periodoEmDias: number = 30
): Promise<PerfilClienteIdeal> {
  const supabase = createServerSupabaseClient()
  const desde = new Date(Date.now() - periodoEmDias * 24 * 60 * 60 * 1000).toISOString()

  const { data, error } = await supabase
    .from('cliques')
    .select('data_clique, referrer, device_type, intention_score')
    .eq('link_id', linkId)
    .gte('data_clique', desde)

  if (error || !data || data.length === 0) {
    return {
      principal_canal: null,
      device_mais_comum: null,
      horario_pico_intencao: null,
      score_medio: 0,
      total_cliques_analisados: 0,
      total_alta_intencao: 0,
      percentual_alta_intencao: 0,
      insights: ['Sem dados suficientes no período selecionado.'],
    }
  }

  // ─── Segmento de alta intenção ──────────────────────────────────
  const altaIntencao = data.filter((c) => (c.intention_score ?? 0) >= 71)

  // Usa cliques de alta intenção para o perfil, com fallback para todos
  const base = altaIntencao.length >= 5 ? altaIntencao : data

  // ─── Canal predominante ─────────────────────────────────────────
  const canais = base.map((c) => {
    if (!c.referrer) return 'Direto'
    if (c.referrer.startsWith('internal:')) return c.referrer.replace('internal:', '')
    try { return new URL(c.referrer).hostname.replace(/^www\./, '') } catch { return 'Outro' }
  })
  const principal_canal = modoArray(canais)

  // ─── Device predominante ────────────────────────────────────────
  const devices = base.map((c) => c.device_type).filter(Boolean)
  const device_mais_comum = modoArray(devices as string[])

  // ─── Horário pico de intenção ───────────────────────────────────
  const horasDias = base.map((c) => {
    const dt = new Date(c.data_clique)
    const hora = getHourBRT(dt)
    const dia  = getDayOfWeekBRT(dt)
    return `${dia}:${hora}`
  })
  const picoStr = modoArray(horasDias)
  let horario_pico_intencao: string | null = null
  if (picoStr) {
    const [diaStr, horaStr] = picoStr.split(':')
    const dia  = parseInt(diaStr, 10)
    const hora = parseInt(horaStr, 10)
    horario_pico_intencao = `${DIAS_NOME[dia]} às ${hora}h`
  }

  // ─── Score médio ─────────────────────────────────────────────────
  const scores = data.map((c) => c.intention_score ?? 0)
  const score_medio = scores.length > 0
    ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
    : 0

  const percentual_alta_intencao = data.length > 0
    ? Math.round((altaIntencao.length / data.length) * 100)
    : 0

  // ─── Insights automáticos ───────────────────────────────────────
  const insights: string[] = []

  if (principal_canal) {
    insights.push(`Seu canal de maior qualidade é "${principal_canal}" — priorize investimentos ali.`)
  }
  if (device_mais_comum === 'mobile') {
    insights.push('A maioria dos visitantes de alta intenção usa celular — certifique-se de que sua página seja mobile-friendly.')
  } else if (device_mais_comum === 'desktop') {
    insights.push('Visitantes de alto valor acessam principalmente no computador — bom indicativo de decisão B2B ou profissional.')
  }
  if (horario_pico_intencao) {
    insights.push(`Concentre anúncios e publicações em "${horario_pico_intencao}" para maximizar cliques quentes.`)
  }
  if (percentual_alta_intencao >= 40) {
    insights.push(`${percentual_alta_intencao}% dos seus cliques são de alta intenção — excelente qualidade de tráfego!`)
  } else if (percentual_alta_intencao < 20) {
    insights.push(`Apenas ${percentual_alta_intencao}% dos cliques têm alta intenção. Considere segmentar melhor sua audiência.`)
  }
  if (altaIntencao.length === 0) {
    insights.push('Nenhum clique com score alto detectado ainda. Tente compartilhar seu link em canais mais segmentados.')
  }

  return {
    principal_canal,
    device_mais_comum,
    horario_pico_intencao,
    score_medio,
    total_cliques_analisados: data.length,
    total_alta_intencao: altaIntencao.length,
    percentual_alta_intencao,
    insights,
  }
}
