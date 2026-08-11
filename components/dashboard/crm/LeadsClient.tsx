'use client'

import { useState } from 'react'
import { 
  Users, 
  Flame, 
  Snowflake, 
  Zap, 
  History, 
  ArrowRight, 
  ExternalLink,
  Search,
  Filter,
  Calendar
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { Button } from '@/components/ui/button'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface Lead {
  id: string
  classification: string
  behavior_score: number
  visits: number
  last_seen_at: string
  source: string | null
  device: string | null
  whatsapp_opened: boolean
  city?: string | null
  state?: string | null
}

export function LeadsClient({ initialLeads }: { initialLeads: any[] }) {
  const [filter, setFilter] = useState<'todos' | 'quente' | 'frio' | 'abandonou'>('todos')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedLead, setSelectedLead] = useState<any>(null)
  const [timeline, setTimeline] = useState<any[]>([])
  const [loadingTimeline, setLoadingTimeline] = useState(false)
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(10)
  const [selectedSlug, setSelectedSlug] = useState<string>('todos')

  // Extrair todos os slugs únicos para o filtro
  const allSlugs = Array.from(new Set(initialLeads.flatMap((l: any) => l.slugs || [])))

  // Filtros
  const filteredLeads = initialLeads.filter(lead => {
    const matchesSearch = lead.source?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          lead.classification.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          lead.nome?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          lead.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          lead.telefone?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          lead.slugs?.some((s: string) => s.toLowerCase().includes(searchTerm.toLowerCase()))
    
    const matchesSlug = selectedSlug === 'todos' || lead.slugs?.includes(selectedSlug)
    
    let matchesStatus = true
    if (filter === 'quente') matchesStatus = (lead.classification === 'quente' || lead.classification === 'recorrente')
    if (filter === 'frio') matchesStatus = lead.classification === 'frio'
    if (filter === 'abandonou') matchesStatus = !lead.whatsapp_opened
    
    return matchesSearch && matchesStatus && matchesSlug
  })

  // Paginação
  const indexOfLastItem = currentPage * itemsPerPage
  const indexOfFirstItem = indexOfLastItem - itemsPerPage
  const currentLeads = filteredLeads.slice(indexOfFirstItem, indexOfLastItem)
  const totalPages = Math.ceil(filteredLeads.length / itemsPerPage)

  const fetchTimeline = async (leadId: string) => {
    setLoadingTimeline(true)
    setSelectedLead(initialLeads.find(l => l.id === leadId))
    try {
      const res = await fetch(`/api/leads/timeline?id=${leadId}`)
      const data = await res.json()
      setTimeline(data.events || [])
    } catch (e) {
      console.error('Erro ao carregar timeline')
    } finally {
      setLoadingTimeline(false)
    }
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Lista de Leads */}
      <div className="lg:col-span-2 space-y-4">
        {/* Barra de Ferramentas */}
        <div className="flex flex-col lg:flex-row lg:items-center gap-4 justify-between bg-white p-4 rounded-2xl border border-gray-100 shadow-sm">
          <div className="flex gap-2 p-1 bg-gray-50 rounded-xl w-fit">
            {(['todos', 'quente', 'frio', 'abandonou'] as const).map((f) => (
              <button
                key={f}
                onClick={() => { setFilter(f); setCurrentPage(1); }}
                className={cn(
                  "px-4 py-1.5 text-xs font-bold rounded-lg transition-all capitalize",
                  filter === f 
                    ? "bg-white text-brand-600 shadow-sm" 
                    : "text-gray-500 hover:text-gray-900"
                )}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="flex flex-1 gap-2 max-w-2xl w-full">
            {/* Seletor de Slug */}
            <select
              value={selectedSlug}
              onChange={(e) => { setSelectedSlug(e.target.value); setCurrentPage(1); }}
              className="bg-gray-50 border-none rounded-xl text-xs font-bold text-gray-600 focus:ring-2 focus:ring-brand-500 px-4 py-2 cursor-pointer"
            >
              <option value="todos">Todos os Links</option>
              {allSlugs.map((slug: any) => (
                <option key={slug} value={slug}>/{slug}</option>
              ))}
            </select>

            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input 
                type="text" 
                placeholder="Buscar origem ou link..."
                className="w-full pl-10 pr-4 py-2 bg-gray-50 border-none rounded-xl text-sm focus:ring-2 focus:ring-brand-500"
                value={searchTerm}
                onChange={(e) => { setSearchTerm(e.target.value); setCurrentPage(1); }}
              />
            </div>
          </div>
        </div>

        {/* Tabela de Leads */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-gray-50/50 border-b border-gray-100">
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Status / Lead</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">Score</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest text-center">Visitas</th>
                <th className="px-6 py-4 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Última Vez</th>
                <th className="px-6 py-4"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {currentLeads.map((lead: any) => (
                <tr 
                  key={lead.id} 
                  className={cn(
                    "group hover:bg-gray-50/50 transition-colors cursor-pointer",
                    selectedLead?.id === lead.id && "bg-brand-50/50"
                  )}
                  onClick={() => fetchTimeline(lead.id)}
                >
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className={cn(
                        "h-10 w-10 rounded-xl flex items-center justify-center shadow-sm",
                        lead.classification === 'quente' || lead.classification === 'recorrente' ? "bg-orange-100 text-orange-600" :
                        lead.classification === 'interessado' ? "bg-brand-100 text-brand-600" : "bg-blue-100 text-blue-600"
                      )}>
                        {lead.classification === 'quente' || lead.classification === 'recorrente' ? <Flame className="h-5 w-5" /> :
                         lead.classification === 'interessado' ? <Zap className="h-5 w-5" /> : <Snowflake className="h-5 w-5" />}
                      </div>
                      <div>
                        {lead.nome ? (
                          <div className="space-y-0.5">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-black text-gray-900">{lead.nome}</p>
                              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[8px] font-bold bg-green-100 text-green-800">
                                Lead
                              </span>
                            </div>
                            <p className="text-[10px] text-gray-500 font-medium">{lead.email} • {lead.telefone}</p>
                          </div>
                        ) : (
                          <p className="text-sm font-bold text-gray-900 capitalize">Visitante Anônimo ({lead.classification})</p>
                        )}
                        <p className="text-[10px] text-gray-400 font-medium">
                          Origem: {lead.source || 'Direto'}
                          {lead.city && ` • ${lead.city}${lead.state ? `, ${lead.state}` : ''}`}
                        </p>
                        {lead.slugs && lead.slugs.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {lead.slugs.map((slug: string) => (
                              <span key={slug} className="text-[8px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded-full font-bold">
                                /{slug}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className={cn(
                      "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-black",
                      lead.behavior_score > 60 ? "bg-orange-100 text-orange-700" : "bg-gray-100 text-gray-700"
                    )}>
                      {lead.behavior_score}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span className="text-sm font-bold text-gray-600">{lead.visits}</span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-xs text-gray-600 font-medium">
                      {format(new Date(lead.last_seen_at), "dd MMM, HH:mm", { locale: ptBR })}
                    </p>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                      Ver Jornada <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Paginação */}
          {totalPages > 1 && (
            <div className="px-6 py-4 bg-gray-50/50 border-t border-gray-100 flex items-center justify-between">
              <p className="text-xs text-gray-500 font-medium">
                Mostrando <span className="font-bold text-gray-900">{indexOfFirstItem + 1}</span> até <span className="font-bold text-gray-900">{Math.min(indexOfLastItem, filteredLeads.length)}</span> de <span className="font-bold text-gray-900">{filteredLeads.length}</span> leads
              </p>
              <div className="flex gap-2">
                <Button 
                  variant="secondary" 
                  size="sm" 
                  onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="rounded-xl font-bold h-8 text-[10px]"
                >
                  Anterior
                </Button>
                <div className="flex items-center px-4 text-[10px] font-bold text-gray-400">
                  Página {currentPage} de {totalPages}
                </div>
                <Button 
                  variant="secondary" 
                  size="sm" 
                  onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="rounded-xl font-bold h-8 text-[10px]"
                >
                  Próxima
                </Button>
              </div>
            </div>
          )}
          {filteredLeads.length === 0 && (
            <div className="py-20 text-center">
              <Users className="h-12 w-12 text-gray-200 mx-auto mb-4" />
              <p className="text-gray-400 font-medium">Nenhum lead encontrado com estes filtros.</p>
            </div>
          )}
        </div>
      </div>

      {/* Painel Lateral: Timeline Jornada */}
      <div className="space-y-4">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-24 min-h-[500px]">
          {!selectedLead ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-20">
              <div className="h-16 w-16 bg-gray-50 rounded-full flex items-center justify-center mb-4">
                <History className="h-8 w-8 text-gray-300" />
              </div>
              <h3 className="text-lg font-bold text-gray-900 mb-1">Jornada do Visitante</h3>
              <p className="text-sm text-gray-400 px-8">Selecione um lead para ver o histórico detalhado de ações e intenções.</p>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-lg font-black text-gray-900">Linha do Tempo</h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">ID: {selectedLead.id.substring(0,8)}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={() => setSelectedLead(null)}>Fechar</Button>
              </div>

              {/* Dados do Lead se Capturado */}
              {selectedLead.nome && (
                <div className="bg-emerald-50/50 rounded-2xl p-4 border border-emerald-100/50">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-6 w-6 bg-emerald-600 rounded-lg flex items-center justify-center">
                      <Users className="h-3.5 w-3.5 text-white" />
                    </div>
                    <h4 className="text-xs font-black text-emerald-900 uppercase tracking-widest">Informações de Contato</h4>
                  </div>
                  
                  <div className="space-y-2 text-xs">
                    <div>
                      <span className="text-gray-400 font-medium block">Nome Completo:</span>
                      <strong className="text-gray-800 font-bold">{selectedLead.nome}</strong>
                    </div>
                    <div>
                      <span className="text-gray-400 font-medium block">E-mail:</span>
                      <strong className="text-gray-800 font-bold">{selectedLead.email}</strong>
                    </div>
                    <div>
                      <span className="text-gray-400 font-medium block">WhatsApp:</span>
                      <div className="flex items-center gap-2 mt-0.5">
                        <strong className="text-gray-800 font-bold">{selectedLead.telefone}</strong>
                        <a
                          href={`https://wa.me/${
                            (selectedLead.telefone || '').replace(/\D/g, '').startsWith('55')
                              ? (selectedLead.telefone || '').replace(/\D/g, '')
                              : `55${(selectedLead.telefone || '').replace(/\D/g, '')}`
                          }?text=${encodeURIComponent(
                            `Olá ${selectedLead.nome ? selectedLead.nome.split(' ')[0] : 'tudo bem'}, vi que você preencheu nosso formulário de contato e demonstrou interesse. Como posso te ajudar hoje?`
                          )}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[10px] bg-green-500 hover:bg-green-600 text-white font-bold px-2.5 py-1 rounded-lg transition-colors cursor-pointer"
                        >
                          Chamar no WhatsApp
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {loadingTimeline ? (
                <div className="py-20 flex justify-center">
                   <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600"></div>
                </div>
               ) : (
              <>
                {/* Resumo de Inteligência (AI Insights) */}
                <div className="bg-brand-50/50 rounded-2xl p-4 border border-brand-100/50 mb-6">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="h-6 w-6 bg-brand-600 rounded-lg flex items-center justify-center">
                      <Zap className="h-3.5 w-3.5 text-white" />
                    </div>
                    <h4 className="text-xs font-black text-brand-900 uppercase tracking-widest">Resumo de Inteligência</h4>
                  </div>
                  
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2 text-xs text-gray-700">
                      <div className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                      <span>Veio do <strong className="text-brand-700">{selectedLead.source || 'Direto'}</strong></span>
                    </li>
                    <li className="flex items-center gap-2 text-xs text-gray-700">
                      <div className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                      <span>Usa <strong className="text-brand-700">{selectedLead.device || 'Dispositivo Desconhecido'}</strong></span>
                    </li>
                    {selectedLead.city && (
                      <li className="flex items-center gap-2 text-xs text-gray-700">
                        <div className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                        <span>Localização: <strong className="text-brand-700">{selectedLead.city}{selectedLead.state ? `, ${selectedLead.state}` : ''}</strong></span>
                      </li>
                    )}
                    <li className="flex items-center gap-2 text-xs text-gray-700">
                      <div className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                      <span>Voltou <strong className="text-brand-700">{selectedLead.visits} vezes</strong> ao seu site</span>
                    </li>
                    <li className="flex items-center gap-2 text-xs text-gray-700">
                      <div className="h-1.5 w-1.5 rounded-full bg-brand-500" />
                      <span>Status: <strong className={cn(
                        "px-2 py-0.5 rounded-md text-[10px] uppercase",
                        selectedLead.classification === 'quente' ? "bg-orange-100 text-orange-700" : "bg-blue-100 text-blue-700"
                      )}>{selectedLead.classification}</strong></span>
                    </li>
                  </ul>
                </div>

                <div className="relative space-y-8 before:absolute before:inset-0 before:ml-4 before:-translate-x-px before:h-full before:w-0.5 before:bg-gray-100">
                  {timeline.map((event: any) => (
                    <div key={event.id} className="relative flex items-center justify-between gap-4 pl-8 group">
                      <div className={cn(
                        "absolute left-0 h-8 w-8 rounded-full border-4 border-white flex items-center justify-center shadow-sm transition-all",
                        event.event === 'whatsapp_open' ? "bg-green-500 text-white scale-110" : "bg-gray-200 text-gray-500"
                      )}>
                        {event.event === 'whatsapp_open' ? <Zap className="h-3 w-3" /> : <div className="h-1.5 w-1.5 rounded-full bg-current" />}
                      </div>
                      <div className="flex-1 bg-gray-50/50 p-3 rounded-xl border border-gray-100 group-hover:bg-white group-hover:shadow-md transition-all">
                        <div className="flex justify-between items-start mb-1">
                           <p className="text-xs font-bold text-gray-900 capitalize">
                             {event.event.replace('_', ' ')}
                           </p>
                           <time className="text-[10px] text-gray-400 font-bold">
                             {format(new Date(event.created_at), "HH:mm", { locale: ptBR })}
                           </time>
                        </div>
                        <p className="text-[10px] text-gray-500 font-medium truncate flex items-center gap-1">
                          Slug: <span className="text-brand-600 font-bold">/{event.slug}</span>
                        </p>
                        {event.metadata?.utm_source && (
                          <p className="text-[9px] text-gray-400 mt-1 italic">Vindo de: {event.metadata.utm_source}</p>
                        )}
                      </div>
                    </div>
                  ))}
                  {timeline.length === 0 && (
                    <p className="text-center py-10 text-gray-400 text-sm italic">Nenhum evento registrado.</p>
                  )}
                </div>
              </>
              )}

              <div className="pt-6 border-t border-gray-100">
                <Button className="w-full bg-brand-600 hover:bg-brand-700 text-white rounded-xl py-6 font-bold shadow-lg shadow-brand-200">
                  Criar Público de Remarketing
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
