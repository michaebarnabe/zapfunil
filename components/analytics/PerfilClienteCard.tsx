'use client'

import { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Users, Lightbulb, Smartphone, Monitor } from 'lucide-react'

interface PerfilData {
  principal_canal: string | null
  device_mais_comum: string | null
  horario_pico_intencao: string | null
  score_medio: number
  total_cliques_analisados: number
  total_alta_intencao: number
  percentual_alta_intencao: number
  insights: string[]
}

function DeviceIcon({ device }: { device: string | null }) {
  if (device === 'mobile')  return <Smartphone className="h-4 w-4 text-brand-500" />
  if (device === 'desktop') return <Monitor className="h-4 w-4 text-brand-500" />
  return <Monitor className="h-4 w-4 text-gray-300" />
}

export function PerfilClienteCard({ linkId }: { linkId: string }) {
  const [data, setData] = useState<PerfilData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/analytics/profile?link_id=${linkId}&periodo=30`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false))
  }, [linkId])

  const semDados = !data || data.total_cliques_analisados === 0

  return (
    <Card>
      <CardHeader>
        <h2 className="font-semibold text-gray-900 flex items-center gap-2">
          <Users className="h-4 w-4 text-brand-500" />
          Perfil do visitante ideal
        </h2>
      </CardHeader>
      <CardBody>
        {loading ? (
          <div className="animate-pulse space-y-3">
            <div className="h-5 bg-gray-100 rounded w-3/4" />
            <div className="h-5 bg-gray-100 rounded w-1/2" />
            <div className="h-5 bg-gray-100 rounded w-2/3" />
          </div>
        ) : semDados ? (
          <p className="text-sm text-gray-400 py-4 text-center">Sem dados suficientes ainda.</p>
        ) : (
          <div className="space-y-5">
            {/* Atributos principais */}
            <div className="grid grid-cols-2 gap-3">
              {data.principal_canal && (
                <div className="bg-gray-50 rounded-xl px-4 py-3">
                  <p className="text-[10px] text-gray-400 uppercase tracking-wide font-medium mb-1">Canal</p>
                  <p className="text-sm font-semibold text-gray-800">{data.principal_canal}</p>
                </div>
              )}
              {data.device_mais_comum && (
                <div className="bg-gray-50 rounded-xl px-4 py-3 flex items-center gap-2">
                  <DeviceIcon device={data.device_mais_comum} />
                  <div>
                    <p className="text-[10px] text-gray-400 uppercase tracking-wide font-medium">Dispositivo</p>
                    <p className="text-sm font-semibold text-gray-800 capitalize">{data.device_mais_comum}</p>
                  </div>
                </div>
              )}
              {data.horario_pico_intencao && (
                <div className="bg-gray-50 rounded-xl px-4 py-3 col-span-2">
                  <p className="text-[10px] text-gray-400 uppercase tracking-wide font-medium mb-1">Horário de pico</p>
                  <p className="text-sm font-semibold text-gray-800 capitalize">{data.horario_pico_intencao}</p>
                </div>
              )}
            </div>

            {/* Qualidade do trafego */}
            <div className="flex items-center gap-3">
              <div className="flex-1 text-center bg-brand-50 border border-brand-100 rounded-xl py-3">
                <p className="text-2xl font-bold text-brand-600">{data.percentual_alta_intencao}%</p>
                <p className="text-[10px] text-brand-500 font-medium mt-0.5">alta intenção</p>
              </div>
              <div className="flex-1 text-center bg-gray-50 border border-gray-100 rounded-xl py-3">
                <p className="text-2xl font-bold text-gray-800">{data.score_medio}</p>
                <p className="text-[10px] text-gray-400 font-medium mt-0.5">score médio</p>
              </div>
            </div>

            {/* Insights */}
            {(data.insights?.length ?? 0) > 0 && (
              <div className="space-y-2 border-t border-gray-50 pt-4">
                <p className="text-xs font-semibold text-gray-500 flex items-center gap-1">
                  <Lightbulb className="h-3 w-3 text-brand-500" />
                  Sugestões de ação
                </p>
                {data.insights.map((insight, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-gray-600 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                    <span className="text-amber-500 mt-0.5 shrink-0">→</span>
                    {insight}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </CardBody>
    </Card>
  )
}
