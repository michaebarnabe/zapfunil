'use client'

import { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Target, Smartphone, Monitor, Tablet } from 'lucide-react'

interface ScoreData {
  total: number
  score_medio: number
  distribuicao: { baixo: number; medio: number; alto: number }
  por_device: { mobile: number; tablet: number; desktop: number }
  periodo_dias: number
}

function ScoreBadge({ score }: { score: number }) {
  const cor =
    score >= 71 ? 'bg-emerald-100 text-emerald-700 border-emerald-200' :
    score >= 41 ? 'bg-amber-100 text-amber-700 border-amber-200' :
                  'bg-red-100 text-red-700 border-red-200'
  const label =
    score >= 71 ? 'Alta intenção' :
    score >= 41 ? 'Intenção média' : 'Baixa intenção'

  return (
    <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full border ${cor}`}>
      {label}
    </span>
  )
}

export function ScoreIntencaoCard({ linkId }: { linkId: string }) {
  const [data, setData] = useState<ScoreData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/analytics/scores?link_id=${linkId}&periodo=30`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false))
  }, [linkId])

  const total = data?.total ?? 0
  const dist = data?.distribuicao

  return (
    <Card>
      <CardHeader>
        <h2 className="font-semibold text-gray-900 flex items-center gap-2">
          <Target className="h-4 w-4 text-brand-500" />
          Score de Intenção
          {data && <ScoreBadge score={data.score_medio} />}
        </h2>
      </CardHeader>
      <CardBody>
        {loading ? (
          <div className="space-y-3 animate-pulse">
            <div className="h-14 bg-gray-100 rounded-xl" />
            <div className="h-4 bg-gray-100 rounded-full" />
            <div className="h-4 bg-gray-100 rounded-full w-3/4" />
          </div>
        ) : !data || total === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">Sem cliques suficientes ainda.</p>
        ) : (
          <div className="space-y-5">
            {/* Score medio */}
            <div className="flex items-center justify-between">
              <div>
                <p className="text-4xl font-bold text-gray-900">{data.score_medio}</p>
                <p className="text-xs text-gray-400 mt-0.5">score médio / 100</p>
              </div>
              <div className="w-16 h-16 relative flex items-center justify-center">
                <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#f3f4f6" strokeWidth="3" />
                  <circle
                    cx="18" cy="18" r="14"
                    fill="none"
                    stroke={data.score_medio >= 71 ? '#10b981' : data.score_medio >= 41 ? '#f59e0b' : '#ef4444'}
                    strokeWidth="3"
                    strokeDasharray={`${(data.score_medio / 100) * 87.96} 87.96`}
                    strokeLinecap="round"
                  />
                </svg>
                <span className="absolute text-xs font-bold text-gray-700">{data.score_medio}%</span>
              </div>
            </div>

            {/* Distribuicao */}
            {dist && (
              <div className="space-y-2">
                {[
                  { label: 'Alta intenção (71–100)', val: dist.alto, cor: 'bg-emerald-500' },
                  { label: 'Média (41–70)', val: dist.medio, cor: 'bg-amber-400' },
                  { label: 'Baixa (0–40)', val: dist.baixo, cor: 'bg-red-400' },
                ].map(({ label, val, cor }) => {
                  const pct = total > 0 ? Math.round((val / total) * 100) : 0
                  return (
                    <div key={label}>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-gray-600">{label}</span>
                        <span className="text-gray-400 font-medium">{val} ({pct}%)</span>
                      </div>
                      <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                        <div className={`h-full ${cor} rounded-full transition-all duration-700`} style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* Device */}
            {data.por_device && (
              <div className="pt-2 border-t border-gray-50">
                <p className="text-xs text-gray-400 mb-2 font-medium uppercase tracking-wide">Dispositivos</p>
                <div className="flex gap-4">
                  {[
                    { icon: <Smartphone className="h-3 w-3" />, label: 'Mobile', val: data.por_device.mobile },
                    { icon: <Tablet className="h-3 w-3" />, label: 'Tablet', val: data.por_device.tablet },
                    { icon: <Monitor className="h-3 w-3" />, label: 'Desktop', val: data.por_device.desktop },
                  ].map(({ icon, label, val }) => (
                    <div key={label} className="flex items-center gap-1.5 text-xs text-gray-500">
                      {icon}
                      <span className="font-medium text-gray-700">{val}</span>
                      <span>{label}</span>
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
