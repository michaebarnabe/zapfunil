'use client'

import { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { BarChart2, Star, TrendingUp, Minus } from 'lucide-react'

interface CanalRanking {
  canal: string
  total_cliques: number
  media_score: number
  percentual_alta_intencao: number
  classificacao: 'excelente' | 'bom' | 'regular'
}

const CLASSIFY_STYLE = {
  excelente: { bg: 'bg-emerald-100 text-emerald-700 border-emerald-200', icon: <Star className="h-3 w-3" /> },
  bom:       { bg: 'bg-amber-100 text-amber-700 border-amber-200', icon: <TrendingUp className="h-3 w-3" /> },
  regular:   { bg: 'bg-gray-100 text-gray-500 border-gray-200', icon: <Minus className="h-3 w-3" /> },
}

export function CanaisQualidadeCard({ linkId }: { linkId: string }) {
  const [canais, setCanais] = useState<CanalRanking[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/analytics/channels?link_id=${linkId}&periodo=30`)
      .then((r) => r.json())
      .then((d) => setCanais(d.ranking ?? []))
      .finally(() => setLoading(false))
  }, [linkId])

  const maxScore = canais.length > 0 ? Math.max(...canais.map((c) => c.media_score)) : 100

  return (
    <Card>
      <CardHeader>
        <h2 className="font-semibold text-gray-900 flex items-center gap-2">
          <BarChart2 className="h-4 w-4 text-brand-500" />
          Ranking de canais
        </h2>
      </CardHeader>
      <CardBody>
        {loading ? (
          <div className="animate-pulse space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-10 bg-gray-100 rounded-xl" />
            ))}
          </div>
        ) : canais.length === 0 ? (
          <p className="text-sm text-gray-400 py-4 text-center">Sem dados suficientes ainda.</p>
        ) : (
          <div className="space-y-3">
            {canais.map((c, i) => {
              const cls = CLASSIFY_STYLE[c.classificacao]
              const pct = maxScore > 0 ? Math.round((c.media_score / maxScore) * 100) : 0
              return (
                <div key={c.canal} className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-300 font-medium w-4">#{i + 1}</span>
                      <span className="text-sm font-medium text-gray-700">{c.canal}</span>
                      <span className={`inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded-full border ${cls.bg}`}>
                        {cls.icon}
                        {c.classificacao}
                      </span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-bold text-gray-900">{c.media_score}</span>
                      <span className="text-xs text-gray-400">/{100} score</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-500 rounded-full transition-all duration-700"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-[10px] text-gray-400 shrink-0">
                      {c.total_cliques} cliques · {c.percentual_alta_intencao}% alto
                    </span>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </CardBody>
    </Card>
  )
}
