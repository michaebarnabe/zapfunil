'use client'

import { useState, useEffect, use } from 'react'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Target, TrendingUp, Users, MousePointerClick, Globe, Sparkles, MessageSquare, Calendar } from 'lucide-react'
import { formatarData } from '@/lib/utils'
import { cn } from '@/lib/utils'

interface PageProps {
  params: Promise<{ token: string }>
}

export default function RelatorioPublicoPage({ params }: PageProps) {
  const resolvedParams = use(params)
  const token = resolvedParams.token
  
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    async function fetchReport() {
      try {
        const resp = await fetch(`/api/public/report?token=${token}`)
        if (!resp.ok) throw new Error('Relatório não encontrado ou expirado')
        const json = await resp.json()
        setData(json)
      } catch (e: any) {
        setError(e.message)
      } finally {
        setLoading(false)
      }
    }
    fetchReport()
  }, [token])

  if (loading) return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
        <p className="text-gray-500 font-medium animate-pulse">Gerando relatório de performance...</p>
      </div>
    </div>
  )

  if (error) return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6 text-center">
      <div className="max-w-md">
        <div className="h-20 w-20 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-6 text-red-500">
           <Calendar className="h-10 w-10" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Acesso Expirado</h1>
        <p className="text-gray-500 mb-8">{error}</p>
        <button onClick={() => window.location.reload()} className="text-brand-600 font-bold hover:underline">Tentar novamente</button>
      </div>
    </div>
  )

  const { link, stats } = data

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#1E293B] pb-20 selection:bg-brand-100 selection:text-brand-900">
      {/* Header Premium */}
      <div className="bg-white border-b border-gray-200/60 sticky top-0 z-50 backdrop-blur-md bg-white/80">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="h-10 w-10 bg-brand-600 rounded-xl flex items-center justify-center shadow-lg shadow-brand-200">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-gray-900 leading-none">Relatório de Conversão</h1>
              <p className="text-[10px] text-gray-400 uppercase tracking-widest font-bold mt-1">INTEL LEAD Analytics <span className="text-brand-500">PRO</span></p>
            </div>
          </div>
          <div className="hidden sm:block text-right">
            <p className="text-xs font-bold text-gray-900">{link.nome_link}</p>
            <p className="text-[10px] text-gray-400">Gerado em {new Date().toLocaleDateString('pt-BR')}</p>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 mt-10 space-y-8 animate-fade-in">
        {/* Intro Section */}
        <section className="bg-white rounded-3xl p-8 border border-gray-100 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-8">
          <div>
            <span className="text-[10px] font-black bg-brand-50 text-brand-600 px-3 py-1 rounded-full uppercase tracking-tighter mb-3 inline-block">Visão Geral da Campanha</span>
            <h2 className="text-3xl font-black text-gray-900 mb-2">{link.nome_link}</h2>
            <p className="text-gray-500 max-w-xl">
              Análise completa de tráfego e qualidade de leads para o WhatsApp <strong>{link.numero_whatsapp}</strong>. 
              Dados coletados desde {formatarData(link.data_criacao)}.
            </p>
          </div>
          
          <div className="flex gap-4">
            <div className="text-center px-6 py-4 bg-gray-50 rounded-2xl border border-gray-100 min-w-[120px]">
              <p className="text-[10px] text-gray-400 uppercase font-bold tracking-widest mb-1">Alcance</p>
              <p className="text-3xl font-black text-brand-600">{stats.totalCliques}</p>
              <p className="text-[9px] text-gray-500 mt-1 italic">Cliques Totais</p>
            </div>
            <div className="text-center px-6 py-4 bg-brand-600 rounded-2xl shadow-xl shadow-brand-100 min-w-[120px]">
              <p className="text-[10px] text-brand-200 uppercase font-bold tracking-widest mb-1">Engajamento</p>
              <p className="text-3xl font-black text-white">{stats.visitantesUnicos}</p>
              <p className="text-[9px] text-brand-200 mt-1 italic">Leads Únicos</p>
            </div>
          </div>
        </section>

        {/* Grid Stats */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Performance UTMs */}
          <Card className="lg:col-span-2 border-0 shadow-sm overflow-hidden rounded-3xl">
             <CardHeader className="bg-gray-50/50 border-b border-gray-100 py-6 px-8">
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-brand-500" />
                  <h3 className="font-black text-gray-800 uppercase tracking-tight">Performance por Criativo / Origem</h3>
                </div>
             </CardHeader>
             <CardBody className="p-8">
                <div className="space-y-6">
                  {stats.utms.map((u: any, idx: number) => {
                    const pct = Math.round((u.total / stats.totalCliques) * 100)
                    return (
                      <div key={idx} className="group">
                        <div className="flex items-center justify-between mb-2">
                          <div>
                            <span className="text-sm font-black text-gray-900">{u.source}</span>
                            <span className="mx-2 text-gray-300">|</span>
                            <span className="text-xs text-gray-500 font-medium">{u.campaign}</span>
                          </div>
                          <span className="text-xs font-bold text-brand-600">{u.total} cliques ({pct}%)</span>
                        </div>
                        <div className="h-3 bg-gray-50 rounded-full overflow-hidden border border-gray-100">
                          <div 
                            className="h-full bg-brand-500 rounded-full transition-all duration-1000" 
                            style={{ width: `${pct}%` }} 
                          />
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                           <div className="flex items-center gap-1.5">
                              <Sparkles className="h-3 w-3 text-amber-500" />
                              <span className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">Qualidade do Lead: {u.avgScore}/100</span>
                           </div>
                           {idx === 0 && u.total > 2 && (
                             <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 px-2 py-0.5 rounded-full">Top Performer</span>
                           )}
                        </div>
                      </div>
                    )
                  })}
                </div>
             </CardBody>
          </Card>

          {/* Lateral Stats */}
          <div className="space-y-8">
             {/* Score Médio */}
             <div className="bg-gray-900 rounded-3xl p-8 text-white relative overflow-hidden shadow-2xl">
                <div className="relative z-10">
                  <p className="text-[10px] text-brand-400 font-black uppercase tracking-widest mb-2">Lead Intention Score</p>
                  <p className="text-5xl font-black mb-2">{stats.avgScore}<span className="text-lg text-gray-500 font-normal ml-1">/100</span></p>
                  <p className="text-xs text-gray-400 leading-relaxed italic opacity-80">
                    Métrica proprietária que mede o interesse real do lead baseada em comportamento, dispositivo e contexto.
                  </p>
                </div>
                <div className="absolute top-[-10%] right-[-10%] w-32 h-32 bg-brand-500/20 rounded-full blur-3xl" />
             </div>

             {/* Canais */}
             <Card className="rounded-3xl border-0 shadow-sm">
                <CardHeader className="py-4 px-6 border-b border-gray-50">
                   <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest">Origens de Tráfego</h3>
                </CardHeader>
                <CardBody className="p-6">
                   <div className="space-y-4">
                      {Object.entries(stats.canais).map(([nome, count]: [any, any]) => (
                        <div key={nome} className="flex items-center justify-between">
                           <div className="flex items-center gap-2">
                             <div className="h-2 w-2 rounded-full bg-brand-500" />
                             <span className="text-sm font-bold text-gray-700">{nome}</span>
                           </div>
                           <span className="text-xs font-black text-gray-400">{count}</span>
                        </div>
                      ))}
                   </div>
                </CardBody>
             </Card>

             {/* Geo */}
             <Card className="rounded-3xl border-0 shadow-sm">
                <CardHeader className="py-4 px-6 border-b border-gray-50">
                   <h3 className="text-xs font-black text-gray-400 uppercase tracking-widest flex items-center gap-2">
                     <Globe className="h-3 w-3 text-brand-500" />
                     Distribuição Geográfica
                   </h3>
                </CardHeader>
                <CardBody className="p-6">
                   <div className="space-y-4">
                      {Object.entries(stats.geo).slice(0, 5).map(([nome, count]: [any, any]) => (
                        <div key={nome}>
                           <div className="flex justify-between text-[11px] mb-1">
                              <span className="text-gray-600 font-medium">{nome}</span>
                              <span className="text-gray-900 font-bold">{count}</span>
                           </div>
                           <div className="h-1 bg-gray-50 rounded-full overflow-hidden">
                              <div className="h-full bg-brand-300 rounded-full" style={{ width: `${Math.round((count/stats.totalCliques)*100)}%` }} />
                           </div>
                        </div>
                      ))}
                   </div>
                </CardBody>
             </Card>
          </div>
        </div>

        {/* Footer/CTA para o dono do relatório */}
        <footer className="mt-20 py-12 border-t border-gray-100 flex flex-col items-center text-center">
           <div className="h-12 w-12 bg-brand-50 rounded-2xl flex items-center justify-center mb-4">
              <MessageSquare className="h-6 w-6 text-brand-600" />
           </div>
           <h4 className="text-xl font-black text-gray-900">Relatório Consolidado INTEL LEAD</h4>
           <p className="text-sm text-gray-500 mt-2 max-w-md">
             Este é um relatório privado gerado automaticamente para acompanhar a performance de seus links do WhatsApp.
           </p>
           <div className="mt-8 flex items-center gap-2 grayscale opacity-50">
              <span className="text-[10px] font-black uppercase tracking-widest text-gray-900">Powered by</span>
              <span className="text-brand-600 font-black text-xs uppercase italic tracking-tighter">INTEL LEAD Analytics</span>
           </div>
        </footer>
      </main>
    </div>
  )
}
