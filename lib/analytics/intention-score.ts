/**
 * Score de Intenção do Clique
 *
 * Calcula um score entre 0 e 100 para cada clique com base em:
 * - Tipo de dispositivo
 * - Horário do clique (comercial vs. fora de hora)
 * - Repetição de IP no mesmo link
 * - Tempo na página (opcional, enviado assincronamente)
 */

import { getHourBRT, getDayOfWeekBRT } from '@/lib/auth'

export type DeviceType = 'mobile' | 'tablet' | 'desktop'
export type ScoreClassificacao = 'baixo' | 'médio' | 'alto'

export interface IntentionScoreParams {
  deviceType: DeviceType | null
  dataClique?: Date
  cliquesIpCount: number           // quantas vezes este IP já clicou neste link (incluindo o atual)
  tempoPagina?: number | null      // segundos na página (opcional)
}

export interface IntentionScoreResult {
  score: number
  classificacao: ScoreClassificacao
  detalhes: {
    pontos_device: number
    pontos_horario: number
    pontos_ip: number
    pontos_tempo: number
  }
}

/**
 * Detecta o tipo de dispositivo pelo user-agent.
 * Usa regex simples, sem dependências externas.
 */
export function detectarDevice(userAgent: string | null): DeviceType {
  if (!userAgent) return 'desktop'
  const ua = userAgent.toLowerCase()
  // Tablet: iPad, Android tablet, Fire tablet, etc.
  if (/ipad|tablet|android(?!.*mobile)|playbook|silk/.test(ua)) return 'tablet'
  // Mobile: iPhone, Android mobile, Windows Phone, etc.
  if (/mobile|iphone|ipod|android.*mobile|blackberry|windows phone|opera mini|iemobile/.test(ua)) return 'mobile'
  return 'desktop'
}

export function calcularScore(params: IntentionScoreParams): IntentionScoreResult {
  const { deviceType, dataClique, cliquesIpCount, tempoPagina } = params
  const agora = dataClique ?? new Date()

  // ─── Pontos por tipo de dispositivo ────────────────────────────
  let pontosDevice = 0
  if (deviceType === 'mobile')  pontosDevice = 25
  if (deviceType === 'tablet')  pontosDevice = 10
  if (deviceType === 'desktop') pontosDevice = 5

  // ─── Pontos por horário ─────────────────────────────────────────
  // Usa timezone America/Sao_Paulo para considerar horário de verão
  const horaBRT = getHourBRT(agora)
  const diaSemana = getDayOfWeekBRT(agora) // 0=dom ... 6=sab

  let pontosHorario = 0
  const ehDiaUtil = diaSemana >= 1 && diaSemana <= 5

  if (ehDiaUtil && horaBRT >= 8 && horaBRT < 18) {
    // Horário comercial (seg-sex, 8h-18h)
    pontosHorario = 20
    // Pico de alta intenção: 12h-14h e 17h-19h (almoço e fim de expediente)
    if ((horaBRT >= 12 && horaBRT < 14) || (horaBRT >= 17 && horaBRT < 19)) {
      pontosHorario = 30
    }
  } else if (!ehDiaUtil && horaBRT >= 10 && horaBRT < 14) {
    // Fim de semana de manhã: bom sinal
    pontosHorario = 10
  }

  // ─── Pontos por IP (frequência no link) ────────────────────────
  let pontosIp = 0
  if (cliquesIpCount === 1) {
    // Primeiro clique — mais valioso (interesse genuíno)
    pontosIp = 25
  } else if (cliquesIpCount <= 3) {
    // 2-3 cliques — possível comparação consciente
    pontosIp = 10
  } else {
    // Mais de 3 cliques — pode ser bot ou curiosidade excessiva
    pontosIp = -10
  }

  // ─── Pontos por tempo na página ──────────────────────────────
  let pontosTempo = 0
  if (tempoPagina != null) {
    if (tempoPagina >= 5 && tempoPagina < 15) {
      pontosTempo = 20   // leu rápido, mas o suficiente
    } else if (tempoPagina >= 15) {
      pontosTempo = 30   // leu com atenção
    }
    // < 5s: 0 pontos (click acidental ou bounce)
  }

  // ─── Score final (clamped 0–100) ───────────────────────────────
  const total = pontosDevice + pontosHorario + pontosIp + pontosTempo
  const score = Math.max(0, Math.min(100, total))

  let classificacao: ScoreClassificacao
  if (score >= 71)      classificacao = 'alto'
  else if (score >= 41) classificacao = 'médio'
  else                  classificacao = 'baixo'

  return {
    score,
    classificacao,
    detalhes: {
      pontos_device:  pontosDevice,
      pontos_horario: pontosHorario,
      pontos_ip:      pontosIp,
      pontos_tempo:   pontosTempo,
    },
  }
}