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

  // ─── Insights gerados por Inteligência Artificial ─────────────────
  let insights: string[] = []

  if (data.length > 0) {
    try {
      const { generateObject } = await import('ai')
      const { z } = await import('zod')
      const { deepseek } = await import('@/lib/ai')

      const promptData = {
        principal_canal,
        device_mais_comum,
        horario_pico_intencao,
        score_medio,
        total_cliques_analisados: data.length,
        total_alta_intencao: altaIntencao.length,
        percentual_alta_intencao,
      }

      const result = await generateObject({
        model: deepseek('deepseek-chat'),
        schema: z.object({
          insights: z.array(z.string()).min(1).max(3)
        }),
        prompt: `Você é um Cientista de Dados de Marketing. 
        Analise os dados abaixo referentes aos cliques de um link de WhatsApp de uma campanha:
        ${JSON.stringify(promptData, null, 2)}
        
        Gere exatamente 3 insights acionáveis, curtos e diretos ao ponto, focados em ajudar o cliente a melhorar sua conversão ou otimizar seus anúncios.
        Responda em português (BR). Seja prático (ex: "Sua taxa de intenção de 85% às sextas sugere que você deve escalar seus anúncios nesse dia").
        Se não houver muitos dados, dê conselhos genéricos sobre como começar a rastrear melhor.`,
      })

      insights = result.object.insights
    } catch (err) {
      console.error('Erro ao gerar insights com IA:', err)
      // Fallback estático
      insights = ['Os dados ainda estão sendo processados pela IA para gerar insights.']
    }
  } else {
    insights = ['Sem dados suficientes no período selecionado.']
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
