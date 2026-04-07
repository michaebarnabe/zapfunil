'use client'

import { useEffect, useState } from 'react'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Globe, MapPin } from 'lucide-react'

interface GeoData {
  topCidades: { nome: string; count: number }[]
  topEstados: { nome: string; count: number }[]
  total: number
}

export function GeoDistribucaoCard({ linkId }: { linkId: string }) {
  const [data, setData] = useState<GeoData | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`/api/analytics/geo?link_id=${linkId}`)
      .then((r) => r.json())
      .then(setData)
      .finally(() => setLoading(false))
  }, [linkId])

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-gray-900 flex items-center gap-2">
            <Globe className="h-4 w-4 text-brand-500" />
            Localização dos Leads
          </h2>
        </CardHeader>
        <CardBody className="space-y-4 animate-pulse">
          <div className="h-20 bg-gray-50 rounded-xl" />
          <div className="h-20 bg-gray-50 rounded-xl" />
        </CardBody>
      </Card>
    )
  }

  const hasData = data && (data.topCidades.length > 0 || data.topEstados.length > 0)

  return (
    <Card>
      <CardHeader>
        <h2 className="font-semibold text-gray-900 flex items-center gap-2 text-sm uppercase tracking-wider">
          <Globe className="h-4 w-4 text-brand-500" />
          Onde estão seus Leads?
        </h2>
      </CardHeader>
      <CardBody className="space-y-6">
        {!hasData ? (
          <div className="text-center py-6">
            <MapPin className="h-8 w-8 text-gray-200 mx-auto mb-2" />
            <p className="text-sm text-gray-400 font-medium px-2">Aguardando mais cliques para mapear sua audiência.</p>
          </div>
        ) : (
          <>
            {/* Top Cidades */}
            <div className="space-y-3">
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest border-b border-gray-50 pb-1 flex justify-between">
                <span>Top Cidades</span>
                <span className="text-brand-500">Cliques</span>
              </p>
              {data.topCidades.map((c, i) => {
                const pct = data.total > 0 ? Math.round((c.count / data.total) * 100) : 0
                return (
                  <div key={c.nome + i}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-700 font-bold truncate max-w-[150px]">{c.nome}</span>
                      <span className="text-brand-600 font-black">{c.count}</span>
                    </div>
                    <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-brand-500 rounded-full transition-all duration-1000" 
                        style={{ width: `${pct}%` }} 
                      />
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Top Estados */}
            <div className="space-y-3 pt-2">
              <p className="text-[10px] text-gray-400 font-black uppercase tracking-widest border-b border-gray-50 pb-1 flex justify-between">
                <span>Top Estados</span>
                <span className="text-brand-500">Volume</span>
              </p>
              {data.topEstados.map((e, i) => {
                const pct = data.total > 0 ? Math.round((e.count / data.total) * 100) : 0
                return (
                  <div key={e.nome + i}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-gray-700 font-bold truncate max-w-[150px]">{e.nome}</span>
                      <span className="text-brand-600 font-black">{e.count}</span>
                    </div>
                    <div className="h-1 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-brand-400 rounded-full opacity-80" 
                        style={{ width: `${pct}%` }} 
                      />
                    </div>
                  </div>
                )
              })}
            </div>
            
            <p className="text-[9px] text-gray-300 italic text-center pt-2">
              Dados baseados em geolocalização por IP.
            </p>
          </>
        )}
      </CardBody>
    </Card>
  )
}
