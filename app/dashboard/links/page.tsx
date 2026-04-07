import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { Card, CardBody } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Link2, Plus, MousePointerClick, ExternalLink, Copy } from 'lucide-react'
import Link from 'next/link'
import { formatarData, gerarUrlZapFunil } from '@/lib/utils'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Meus Links',
}

export default async function LinksPage() {
  const sessao = await obterSessao()
  const supabase = createServerSupabaseClient()

  const { data: links } = await supabase
    .from('links')
    .select(`
      *,
      cliques(count)
    `)
    .eq('usuario_id', sessao!.userId)
    .order('data_criacao', { ascending: false })

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Meus Links</h1>
          <p className="text-gray-500 mt-1">{links?.length || 0} link{(links?.length || 0) !== 1 ? 's' : ''} criado{(links?.length || 0) !== 1 ? 's' : ''}</p>
        </div>
        <Link href="/dashboard/links/criar">
          <Button id="btn-novo-link">
            <Plus className="h-4 w-4" />
            Novo link
          </Button>
        </Link>
      </div>

      {/* Lista */}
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
            <Link href="/dashboard/links/criar">
              <Button>
                <Plus className="h-4 w-4" />
                Criar primeiro link
              </Button>
            </Link>
          </CardBody>
        </Card>
      ) : (
        <div className="space-y-3">
          {links.map((link) => {
            const zapUrl = gerarUrlZapFunil(link.slug)
            const totalCliques = (link as any).cliques?.[0]?.count || 0

            return (
              <Card key={link.id} className="hover:shadow-md transition-shadow overflow-hidden">
                <CardBody className="flex flex-col sm:flex-row items-start sm:items-center gap-4 py-4 sm:py-5">
                  {/* Ícone e Info Principal */}
                  <div className="flex items-center gap-3 flex-1 min-w-0 w-full">
                    <div className="h-12 w-12 rounded-xl bg-brand-50 flex items-center justify-center flex-shrink-0">
                      <Link2 className="h-6 w-6 text-brand-500" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-0.5">
                        <h3 className="font-bold text-gray-900 truncate">{link.nome_link}</h3>
                        <span className={`badge-${link.ativo ? 'ativo' : 'inativo'}`}>
                          <span className={`h-1.5 w-1.5 rounded-full ${link.ativo ? 'bg-green-500' : 'bg-gray-400'}`}></span>
                          {link.ativo ? 'Ativo' : 'Inativo'}
                        </span>
                        {(link as any).categoria && (
                          <span className="px-2 py-0.5 rounded-md bg-brand-50 border border-brand-100 text-[10px] font-bold text-brand-700 uppercase tracking-tighter">
                            {(link as any).categoria}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 truncate break-all">
                        {new URL(zapUrl).host}/<span className="text-brand-600 font-medium">{link.slug}</span>
                      </p>
                      <p className="text-[10px] text-gray-400 mt-1 uppercase font-medium tracking-wider">
                        Criado em {formatarData(link.data_criacao)}
                      </p>
                    </div>
                  </div>

                  {/* Cliques e Ações (Separados no mobile para melhor encaixe) */}
                  <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-gray-50">
                    <div className="flex items-center gap-2 px-3 sm:px-4 py-1.5 bg-gray-50 rounded-lg">
                      <MousePointerClick className="h-4 w-4 text-brand-500" />
                      <div className="flex flex-col sm:items-center">
                        <span className="text-lg font-bold text-gray-900 leading-none">{totalCliques}</span>
                        <span className="text-[9px] text-gray-400 uppercase tracking-tighter">cliques</span>
                      </div>
                    </div>

                    <Link href={`/dashboard/links/${link.id}`} className="flex-shrink-0">
                      <Button size="sm" variant="secondary" className="text-xs h-9" id={`btn-ver-link-${link.id}`}>
                        Ver detalhes
                      </Button>
                    </Link>
                  </div>
                </CardBody>
              </Card>
            )
          })}
        </div>
      )}
    </div>
  )
}
