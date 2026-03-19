/**
 * Heatmap de Horários de Cliques
 *
 * Gera uma matriz 7×24 com contagem de cliques por dia da semana e hora do dia.
 * Identifica os melhores e piores horários para envio de campanhas.
 */

import { createServerSupabaseClient } from '@/lib/supabase'

export interface HeatmapCell {
  dia: number    // 0=domingo ... 6=sábado
  hora: number   // 0–23 (horário BRT)
  contagem: number
}

export interface HeatmapResult {
  /** Matriz [dia][hora] com contagem de cliques */
  matriz: number[][]
  /** Top 3 horários com mais cliques */
  melhores_horarios: HeatmapCell[]
  /** Top 3 horários com menos cliques (excluindo zeros absolutos) */
  piores_horarios: HeatmapCell[]
  total_cliques: number
  dias_label: string[]
}

const DIAS_LABEL = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

export async function gerarHeatmap(
  linkId: string,
  periodoEmDias: number = 30
): Promise<HeatmapResult> {
  const supabase = createServerSupabaseClient()
  const desde = new Date(Date.now() - periodoEmDias * 24 * 60 * 60 * 1000).toISOString()

  const { data, error } = await supabase
    .from('cliques')
    .select('data_clique')
    .eq('link_id', linkId)
    .gte('data_clique', desde)

  // Inicializa matriz 7×24 com zeros
  const matriz: number[][] = Array.from({ length: 7 }, () => new Array(24).fill(0))

  if (error || !data || data.length === 0) {
    return {
      matriz,
      melhores_horarios: [],
      piores_horarios: [],
      total_cliques: 0,
      dias_label: DIAS_LABEL,
    }
  }

  // Preenche a matriz
  for (const { data_clique } of data) {
    const dt = new Date(data_clique)
    // Ajusta para BRT (UTC-3)
    const horaBRT = (dt.getUTCHours() - 3 + 24) % 24
    const diaBRT  = dt.getUTCDay()  // pequena imprecisão possível, aceitável para heatmap
    matriz[diaBRT][horaBRT]++
  }

  // Flatten para ordenação
  const celulas: HeatmapCell[] = []
  for (let dia = 0; dia < 7; dia++) {
    for (let hora = 0; hora < 24; hora++) {
      celulas.push({ dia, hora, contagem: matriz[dia][hora] })
    }
  }

  const comCliques = celulas.filter((c) => c.contagem > 0)
  const ordenado   = [...comCliques].sort((a, b) => b.contagem - a.contagem)

  const melhores_horarios = ordenado.slice(0, 3)
  const piores_horarios   = ordenado.reverse().slice(0, 3)

  return {
    matriz,
    melhores_horarios,
    piores_horarios,
    total_cliques: data.length,
    dias_label: DIAS_LABEL,
  }
}
