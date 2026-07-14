import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { Card, CardBody } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Link2, Plus, MousePointerClick, ExternalLink, Copy } from 'lucide-react'
import Link from 'next/link'
import { formatarData, identificarOrigem, gerarUrlIntelLead } from '@/lib/utils'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Meus Links',
}

export default async function LinksPage({ searchParams }: { searchParams: Promise<{ cliente_id?: string }> }) {
  const sessao = await obterSessao()
  if (!sessao || !sessao.agencia_id) return null

  const resolvedParams = await searchParams
  const selectedClienteId = resolvedParams.cliente_id
  const supabase = createServerSupabaseClient()

  let query = supabase
    .from('links')
    .select(`
      *,
      cliques(count)
    `)
    .eq('agencia_id', sessao.agencia_id)
    .order('data_criacao', { ascending: false })

  if (selectedClienteId) {
    query = query.eq('cliente_id', selectedClienteId)
  } else {
    query = query.is('cliente_id', null)
  }

  const { data: links } = await query

  const { data: clientes } = await supabase
    .from('clientes')
    .select('id, slug_dominio')
    .eq('agencia_id', sessao!.agencia_id)

  const clienteMap = new Map(clientes?.map(c => [c.id, c.slug_dominio]) || [])

  const { data: agencia } = await supabase
    .from('agencias')
    .select('slug_dominio')
    .eq('id', sessao!.agencia_id)
    .single()

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meus Links</h1>
          <p className="text-gray-500 mt-1">{links?.length || 0} link{(links?.length || 0) !== 1 ? 's' : ''} criado{(links?.length || 0) !== 1 ? 's' : ''}</p>
        </div>
        <Link href={selectedClienteId ? `/dashboard/links/criar?cliente_id=${selectedClienteId}` : "/dashboard/links/criar"}>
          <Button id="btn-novo-link">
            <Plus className="h-4 w-4" />
            Novo link
          </Button>
        </Link>
      </div>

      {/* Lista de Links em formato de Tabela */}
      {!links || links.length === 0 ? (
        <Card>
          <CardBody className="text-center py-16">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
              <Link2 className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Nenhum link criado ainda</h3>
            <p className="text-sm text-gray-500 mb-6 max-w-xs mx-auto">
              Crie seu primeiro link de WhatsApp com mensagem automática
            </p>
            <Link href={selectedClienteId ? `/dashboard/links/criar?cliente_id=${selectedClienteId}` : "/dashboard/links/criar"}>
              <Button>
                <Plus className="h-4 w-4" />
                Criar primeiro link
              </Button>
            </Link>
          </CardBody>
        </Card>
      ) : (
        <Card className="overflow-hidden border-none shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  <th className="px-6 py-4">Link / Informações</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Cliques</th>
                  <th className="px-6 py-4">Criado em</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {links.map((link) => {
                  const clienteDominio = link.cliente_id ? clienteMap.get(link.cliente_id) : undefined
                  const agenciaDominio = agencia?.slug_dominio
                  const zapUrl = gerarUrlIntelLead(link.slug, clienteDominio, agenciaDominio)
                  const totalCliques = (link as any).cliques?.[0]?.count || 0

                  return (
                    <tr key={link.id} className="hover:bg-gray-50/50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-10 w-10 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                            <Link2 className="h-5 w-5 text-brand-500" />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="font-bold text-gray-900 truncate block max-w-[200px]">{link.nome_link}</span>
                              {(link as any).categoria && (
                                <span className="px-1.5 py-0.5 rounded bg-brand-50 border border-brand-100 text-[9px] font-bold text-brand-700 uppercase">
                                  {(link as any).categoria}
                                </span>
                              )}
                            </div>
                            <div className="flex items-center gap-1.5 text-sm text-gray-500">
                              <span className="truncate">{new URL(zapUrl).host}/<span className="text-brand-600 font-medium">{link.slug}</span></span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${link.ativo ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${link.ativo ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`}></span>
                          {link.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-gray-900">
                          <MousePointerClick className="h-4 w-4 text-brand-500" />
                          <span className="font-bold">{totalCliques}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-xs text-gray-400">
                        {formatarData(link.data_criacao)}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link href={`/dashboard/links/${link.id}`}>
                          <Button size="sm" variant="secondary" className="h-9 px-4 text-xs font-bold rounded-lg border-gray-200 group-hover:border-brand-500 group-hover:text-brand-600 transition-all">
                            Gerenciar
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )
    }
    </div>
  )
}
