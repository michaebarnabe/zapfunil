'use client'

import { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Clock, Flame } from 'lucide-react'

interface HeatmapResult {
  matriz: number[][]
  melhores_horarios: { dia: number; hora: number; contagem: number }[]
  piores_horarios: { dia: number; hora: number; contagem: number }[]
  total_cliques: number
  dias_label: string[]
}

const HORAS_LABEL = ['0h', '', '2h', '', '4h', '', '6h', '', '8h', '', '10h', '', '12h', '', '14h', '', '16h', '', '18h', '', '20h', '', '22h', '']

function cor(val: number, max: number): string {
  if (max === 0 || val === 0) return 'bg-gray-100'
  const ratio = val / max
  if (ratio < 0.2) return 'bg-brand-100'
  if (ratio < 0.4) return 'bg-brand-200'
  if (ratio < 0.6) return 'bg-brand-400'
  if (ratio < 0.8) return 'bg-brand-500'
  return 'bg-brand-600'
}

export function HeatmapCard({ linkId }: { linkId: string }) {
  const [data, setData] = useState<HeatmapResult | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/analytics/heatmap?link_id=${linkId}&periodo=30`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false))
  }, [linkId])

  const max = data?.matriz?.length ? Math.max(...data.matriz.flat()) : 0
  const dias = data?.dias_label ?? ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']

  return (
    <Card>
      <CardHeader>
        <h2 className="font-semibold text-gray-900 flex items-center gap-2">
          <Flame className="h-4 w-4 text-brand-500" />
          Heatmap de horários
        </h2>
      </CardHeader>
      <CardBody>
        {loading ? (
          <div className="animate-pulse space-y-2">
            {[...Array(7)].map((_, i) => (
              <div key={i} className="h-5 bg-gray-100 rounded" />
            ))}
          </div>
        ) : !data || !data.matriz?.length || data.total_cliques === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">Sem dados suficientes para o heatmap.</p>
        ) : (
          <div className="space-y-4">
            {/* Grid */}
            <div className="overflow-x-auto">
              <div className="min-w-[360px]">
                {/* Labels de hora */}
                <div className="flex mb-1 pl-8">
                  {HORAS_LABEL.map((h, i) => (
                    <div key={i} className="flex-1 text-center text-[9px] text-gray-300">{h}</div>
                  ))}
                </div>
                {/* Linhas por dia */}
                {data.matriz.map((linha, dia) => (
                  <div key={dia} className="flex items-center gap-0.5 mb-0.5">
                    <span className="text-[10px] text-gray-400 font-medium w-7 shrink-0">{dias[dia]}</span>
                    {linha.map((val, hora) => (
                      <div
                        key={hora}
                        className={`flex-1 aspect-square rounded-sm ${cor(val, max)} cursor-default transition-opacity hover:opacity-80`}
                        title={`${dias[dia]} ${hora}h: ${val} cliques`}
                      />
                    ))}
                  </div>
                ))}
              </div>
            </div>

            {/* Legenda */}
            <div className="flex items-center gap-1 justify-end">
              <span className="text-[10px] text-gray-400">menos</span>
              {['bg-gray-100', 'bg-brand-100', 'bg-brand-200', 'bg-brand-400', 'bg-brand-500', 'bg-brand-600'].map((c) => (
                <div key={c} className={`w-3 h-3 rounded-sm ${c}`} />
              ))}
              <span className="text-[10px] text-gray-400">mais</span>
            </div>

            {/* Melhores horários */}
            {data.melhores_horarios.length > 0 && (
              <div className="pt-3 border-t border-gray-50">
                <p className="text-xs font-semibold text-gray-500 flex items-center gap-1 mb-2">
                  <Clock className="h-3 w-3 text-brand-500" />
                  Melhores horários para postar
                </p>
                <div className="space-y-1">
                  {data.melhores_horarios.map((h, i) => (
                    <div key={i} className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">{dias[h.dia]} às {h.hora}h</span>
                      <span className="font-medium text-brand-600">{h.contagem} cliques</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </CardBody>
    </Card>
  )
}
