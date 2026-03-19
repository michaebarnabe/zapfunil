/**
 * Sistema de Alertas em Tempo Real
 *
 * Detecta eventos notáveis nos cliques recentes:
 * - Rajada de alta intenção: vários cliques com score >= 71 em pouco tempo
 * - Pico de tráfego: volume acima do dobro da média recente
 */

import { createServerSupabaseClient } from '@/lib/supabase'

export type AlertaSeveridade = 'info' | 'warning' | 'critical'
export type AlertaTipo = 'alta_intencao' | 'pico_trafego'

export interface Alerta {
  tipo: AlertaTipo
  mensagem: string
  severidade: AlertaSeveridade
  dados: Record<string, unknown>
  gerado_em: string
}

const JANELA_ALTA_INTENCAO_MIN = 15    // minutos
const THRESHOLD_ALTA_INTENCAO = 3      // mínimo de cliques alta intenção para alertar
const JANELA_PICO_MIN = 10             // minutos da janela recente
const JANELA_BASELINE_MIN = 60         // minutos para calcular a média (baseline)
const MULTIPLO_PICO = 2                // cliques recentes > 2× a média do baseline

export async function verificarAlertas(linkId: string): Promise<Alerta[]> {
  const supabase = createServerSupabaseClient()
  const agora = new Date()

  const janelaPicoMs        = JANELA_PICO_MIN        * 60 * 1000
  const janelaAltaMs        = JANELA_ALTA_INTENCAO_MIN * 60 * 1000
  const janelaBaselineMs    = JANELA_BASELINE_MIN      * 60 * 1000

  const desde1h = new Date(agora.getTime() - janelaBaselineMs).toISOString()

  const { data, error } = await supabase
    .from('cliques')
    .select('data_clique, intention_score')
    .eq('link_id', linkId)
    .gte('data_clique', desde1h)

  if (error || !data || data.length === 0) return []

  const alertas: Alerta[] = []
  const agoras = agora.getTime()

  // ─── Filtros de janelas temporais ──────────────────────────────
  const recentes10min = data.filter(
    (c) => agoras - new Date(c.data_clique).getTime() <= janelaPicoMs
  )
  const recentes15min = data.filter(
    (c) => agoras - new Date(c.data_clique).getTime() <= janelaAltaMs
  )
  const anteriores10min = data.filter(
    (c) => agoras - new Date(c.data_clique).getTime() > janelaPicoMs
  )

  // ─── Alerta 1: Alta Intenção em Rajada ─────────────────────────
  const altaIntencaoRecente = recentes15min.filter(
    (c) => (c.intention_score ?? 0) >= 71
  )

  if (altaIntencaoRecente.length >= THRESHOLD_ALTA_INTENCAO) {
    const media = altaIntencaoRecente.reduce(
      (sum, c) => sum + (c.intention_score ?? 0), 0
    ) / altaIntencaoRecente.length

    const severidade: AlertaSeveridade =
      altaIntencaoRecente.length >= 10 ? 'critical'
      : altaIntencaoRecente.length >= 5 ? 'warning'
      : 'info'

    alertas.push({
      tipo: 'alta_intencao',
      mensagem: `${altaIntencaoRecente.length} cliques de alta intenção nos últimos ${JANELA_ALTA_INTENCAO_MIN} minutos (score médio: ${Math.round(media)})`,
      severidade,
      dados: {
        cliques_alta_intencao: altaIntencaoRecente.length,
        score_medio: Math.round(media),
        janela_minutos: JANELA_ALTA_INTENCAO_MIN,
      },
      gerado_em: agora.toISOString(),
    })
  }

  // ─── Alerta 2: Pico de Tráfego ─────────────────────────────────
  const totalRecente   = recentes10min.length
  const totalAnterior  = anteriores10min.length
  const periodoAnteriorMin = JANELA_BASELINE_MIN - JANELA_PICO_MIN  // 50 min

  // Normaliza o baseline para o mesmo período de 10 min
  const mediaBaseline = periodoAnteriorMin > 0
    ? (totalAnterior / periodoAnteriorMin) * JANELA_PICO_MIN
    : 0

  if (totalRecente > 0 && totalRecente > mediaBaseline * MULTIPLO_PICO) {
    const severidade: AlertaSeveridade =
      totalRecente > mediaBaseline * 5 ? 'critical'
      : totalRecente > mediaBaseline * 3 ? 'warning'
      : 'info'

    alertas.push({
      tipo: 'pico_trafego',
      mensagem: `${totalRecente} cliques nos últimos ${JANELA_PICO_MIN} min (${MULTIPLO_PICO}× acima da média)`,
      severidade,
      dados: {
        cliques_recentes: totalRecente,
        media_baseline: Math.round(mediaBaseline * 10) / 10,
        janela_recente_min: JANELA_PICO_MIN,
        janela_baseline_min: JANELA_BASELINE_MIN,
      },
      gerado_em: agora.toISOString(),
    })
  }

  return alertas
}
