/**
 * Ranking de Canais por Qualidade
 *
 * Analisa de onde vêm os cliques e qual canal traz visitantes
 * com maior intenção de contato.
 */

import { createServerSupabaseClient } from '@/lib/supabase'

export type CanalClassificacao = 'excelente' | 'bom' | 'regular'

export interface CanalRanking {
  canal: string
  total_cliques: number
  media_score: number
  percentual_alta_intencao: number   // % com score >= 71
  classificacao: CanalClassificacao
}

/** Converte o campo `referrer` bruto num rótulo legível */
function normalizarCanal(referrer: string | null): string {
  if (!referrer) return 'Direto'

  // Canais internos (utm_source / src)
  if (referrer.startsWith('internal:')) {
    const src = referrer.replace('internal:', '')
    if (src === 'qr')         return 'QR Code'
    if (src === 'instagram')  return 'Instagram'
    if (src === 'facebook')   return 'Facebook'
    if (src === 'tiktok')     return 'TikTok'
    if (src === 'youtube')    return 'YouTube'
    if (src === 'email')      return 'E-mail'
    if (src === 'whatsapp')   return 'WhatsApp'
    if (src === 'telegram')   return 'Telegram'
    // Capitaliza qualquer outra fonte
    return src.charAt(0).toUpperCase() + src.slice(1)
  }

  // Referrer de domínio externo
  try {
    const url = new URL(referrer)
    const hostname = url.hostname.replace(/^www\./, '')
    if (hostname.includes('instagram')) return 'Instagram'
    if (hostname.includes('facebook') || hostname.includes('fb.')) return 'Facebook'
    if (hostname.includes('tiktok'))  return 'TikTok'
    if (hostname.includes('youtube') || hostname.includes('youtu.be')) return 'YouTube'
    if (hostname.includes('google'))  return 'Google'
    if (hostname.includes('t.co') || hostname.includes('twitter') || hostname.includes('x.com')) return 'Twitter/X'
    if (hostname.includes('whatsapp')) return 'WhatsApp'
    if (hostname.includes('telegram')) return 'Telegram'
    return hostname
  } catch {
    return 'Outro'
  }
}

function classificarCanal(mediaScore: number, percentualAlta: number): CanalClassificacao {
  if (mediaScore >= 60 && percentualAlta >= 30) return 'excelente'
  if (mediaScore >= 40 || percentualAlta >= 15) return 'bom'
  return 'regular'
}

export async function rankingCanais(
  linkId: string,
  periodoEmDias: number = 30
): Promise<CanalRanking[]> {
  const supabase = createServerSupabaseClient()
  const desde = new Date(Date.now() - periodoEmDias * 24 * 60 * 60 * 1000).toISOString()

  const { data, error } = await supabase
    .from('cliques')
    .select('referrer, intention_score')
    .eq('link_id', linkId)
    .gte('data_clique', desde)

  if (error || !data || data.length === 0) return []

  // Agrupa por canal normalizado
  const mapa = new Map<string, { scores: number[]; total: number }>()

  for (const clique of data) {
    const canal = normalizarCanal(clique.referrer)
    const entry = mapa.get(canal) ?? { scores: [], total: 0 }
    entry.total++
    if (clique.intention_score != null) entry.scores.push(clique.intention_score)
    mapa.set(canal, entry)
  }

  const resultado: CanalRanking[] = []

  for (const [canal, { scores, total }] of mapa) {
    const mediaScore = scores.length > 0
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0

    const altaIntencao = scores.filter((s) => s >= 71).length
    const percentualAlta = scores.length > 0
      ? Math.round((altaIntencao / scores.length) * 100)
      : 0

    resultado.push({
      canal,
      total_cliques: total,
      media_score: mediaScore,
      percentual_alta_intencao: percentualAlta,
      classificacao: classificarCanal(mediaScore, percentualAlta),
    })
  }

  // Ordena por score médio decrescente
  return resultado.sort((a, b) => b.media_score - a.media_score)
}
