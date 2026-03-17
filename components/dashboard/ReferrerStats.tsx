'use client'

import { Card, CardBody, CardHeader } from '@/components/ui/Card'
import { Globe, Instagram, Facebook, Link2, Share2 } from 'lucide-react'

interface Referrer {
  name: string
  count: number
  percentage: number
}

interface ReferrerStatsProps {
  data: Referrer[]
}

export function ReferrerStats({ data }: ReferrerStatsProps) {
  function getIcon(name: string) {
    const n = name.toLowerCase()
    if (n.includes('instagram')) return <Instagram className="h-4 w-4 text-pink-500" />
    if (n.includes('facebook')) return <Facebook className="h-4 w-4 text-blue-600" />
    if (n.includes('whatsapp')) return <Share2 className="h-4 w-4 text-green-500" />
    if (n === 'Direto') return <Globe className="h-4 w-4 text-gray-400" />
    return <Link2 className="h-4 w-4 text-gray-400" />
  }

  return (
    <Card className="h-full">
      <CardHeader>
        <h3 className="font-semibold text-gray-900">Origem dos Leads</h3>
      </CardHeader>
      <CardBody className="space-y-4">
        {data.length === 0 ? (
          <p className="text-sm text-gray-500 text-center py-8">Nenhum dado de origem ainda.</p>
        ) : (
          data.map((item) => (
            <div key={item.name} className="space-y-1.5">
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  {getIcon(item.name)}
                  <span className="font-medium text-gray-700">{item.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-gray-900 font-bold">{item.count}</span>
                  <span className="text-gray-400 text-xs">({item.percentage}%)</span>
                </div>
              </div>
              <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                <div 
                  className="bg-brand-500 h-full rounded-full transition-all duration-1000"
                  style={{ width: `${item.percentage}%` }}
                />
              </div>
            </div>
          ))
        )}
      </CardBody>
    </Card>
  )
}
