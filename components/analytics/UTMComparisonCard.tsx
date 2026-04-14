'use client'

import { useState, useEffect } from 'react'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Target, TrendingUp, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

interface UTMStat {
  source: string
  campaign: string
  total: number
  avgScore: number
}

export function UTMComparisonCard({ linkId }: { linkId: string }) {
  const [data, setData] = useState<UTMStat[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchData() {
      try {
        const resp = await fetch(`/api/analytics/utms?linkId=${linkId}`)
        const json = await resp.json()
        if (json.utms) setData(json.utms)
      } catch (e) {
        console.error('Erro ao buscar UTMs:', e)
      } finally {
        setLoading(false)
      }
    }
    fetchData()
  }, [linkId])

  if (loading) {
    return <div className="h-48 bg-gray-50 rounded-2xl animate-pulse flex items-center justify-center text-gray-400 text-sm">Carregando comparativo de anúncios...</div>
  }

  if (data.length === 0) return null

  return (
    <Card className="col-span-1 sm:col-span-2">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Target className="h-5 w-5 text-brand-500" />
            <h2 className="font-semibold text-gray-900">Performance por Anúncio (ROI)</h2>
          </div>
          <span className="text-[10px] font-bold bg-brand-50 text-brand-600 px-2 py-1 rounded-full uppercase">UTM Analytics</span>
        </div>
      </CardHeader>
      <CardBody>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-[10px] text-gray-400 uppercase tracking-widest border-b border-gray-100">
                <th className="pb-3 font-black">Origem / Campanha</th>
                <th className="pb-3 font-black text-center">Cliques</th>
                <th className="pb-3 font-black">Qualidade (Score)</th>
                <th className="pb-3 font-black text-right">Performance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {data.map((stat, idx) => {
                const isWinner = idx === 0 && stat.total > 5
                return (
                  <tr key={`${stat.source}-${stat.campaign}`} className="group hover:bg-gray-50/50 transition-colors">
                    <td className="py-4">
                      <p className="text-sm font-bold text-gray-900">{stat.source}</p>
                      <p className="text-xs text-gray-500">{stat.campaign}</p>
                    </td>
                    <td className="py-4 text-center">
                      <span className="text-sm font-medium text-gray-700">{stat.total}</span>
                    </td>
                    <td className="py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-gray-100 rounded-full max-w-[60px] overflow-hidden">
                          <div 
                            className={cn(
                              "h-full rounded-full",
                              stat.avgScore > 70 ? "bg-emerald-500" : stat.avgScore > 40 ? "bg-amber-500" : "bg-red-500"
                            )} 
                            style={{ width: `${stat.avgScore}%` }}
                          />
                        </div>
                        <span className="text-xs font-bold text-gray-600">{stat.avgScore}</span>
                      </div>
                    </td>
                    <td className="py-4 text-right">
                      {isWinner ? (
                         <div className="inline-flex items-center gap-1 text-[10px] font-black bg-emerald-50 text-emerald-600 px-2 py-0.5 rounded-full uppercase tracking-tighter border border-emerald-100">
                            <TrendingUp className="h-3 w-3" />
                            Melhor ROI
                         </div>
                      ) : (
                        <span className="text-[10px] text-gray-400 uppercase">Estável</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
        
        <div className="mt-6 flex items-start gap-2 p-3 bg-blue-50/50 rounded-xl border border-blue-100">
          <AlertCircle className="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
          <p className="text-[10px] text-blue-700 leading-relaxed">
            <strong>Dica Pro:</strong> Invista mais nos anúncios com o selo &quot;Melhor ROI&quot;. Eles estão trazendo o público com maior intenção de compra para o seu WhatsApp.
          </p>
        </div>
      </CardBody>
    </Card>
  )
}
