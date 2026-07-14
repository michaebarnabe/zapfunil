import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'
import { Card, CardBody } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Users, Plus, BarChart2 } from 'lucide-react'
import Link from 'next/link'
import { formatarData } from '@/lib/utils'
import type { Metadata } from 'next'
import { ClienteListActions } from './components/ClienteListActions'
import { ClienteItemActions } from './components/ClienteItemActions'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Meus Clientes',
}

export default async function ClientesPage() {
  const sessao = await obterSessao()
  if (!sessao || !sessao.agencia_id) {
    return (
      <div className="p-6 text-center">
        <h1>Acesso negado</h1>
        <p>Apenas agências podem gerenciar clientes.</p>
      </div>
    )
  }

  const supabase = createServerSupabaseClient()

  const { data: clientes } = await supabase
    .from('clientes')
    .select(`*, relatorios(id)`)
    .eq('agencia_id', sessao.agencia_id)
    .order('data_criacao', { ascending: false })

  const { data: agenciaInfo } = await supabase
    .from('agencias')
    .select('slug_dominio, planos(limite_clientes)')
    .eq('id', sessao.agencia_id)
    .single()

  const limiteClientes = (agenciaInfo?.planos as any)?.limite_clientes || 0
  const totalClientes = clientes?.length || 0
  const reachedLimit = limiteClientes > 0 && totalClientes >= limiteClientes

  // Construct the base URL for the agency's custom domain
  const protocol = process.env.NODE_ENV === 'development' ? 'http://' : 'https://'
  const appDomain = process.env.NEXT_PUBLIC_APP_URL?.replace('https://', '').replace('http://', '').replace(/\/$/, '') || 'intellead.com.br'
  
  let customDomain = appDomain
  if (agenciaInfo?.slug_dominio) {
    if (agenciaInfo.slug_dominio.includes('.')) {
      customDomain = agenciaInfo.slug_dominio
    } else {
      customDomain = `${agenciaInfo.slug_dominio}.${appDomain}`
    }
  }
  const baseUrl = `${protocol}${customDomain}`

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Clientes</h1>
          <p className="text-gray-500 mt-1">
            {totalClientes} de {limiteClientes > 0 ? limiteClientes : '∞'} clientes cadastrados
          </p>
        </div>
        <ClienteListActions reachedLimit={reachedLimit} />
      </div>

      {!clientes || clientes.length === 0 ? (
        <Card>
          <CardBody className="text-center py-16">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-gray-100 flex items-center justify-center mb-4">
              <Users className="h-8 w-8 text-gray-400" />
            </div>
            <h3 className="font-semibold text-gray-900 mb-1">Nenhum cliente cadastrado</h3>
            <p className="text-sm text-gray-500 mb-6 max-w-xs mx-auto">
              Adicione clientes para gerar links de rastreamento e painéis isolados.
            </p>
            <ClienteListActions reachedLimit={reachedLimit} />
          </CardBody>
        </Card>
      ) : (
        <Card className="overflow-hidden border-none shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
                  <th className="px-6 py-4">Cliente</th>
                  <th className="px-6 py-4">Contato / Domínio</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Data de Criação</th>
                  <th className="px-6 py-4 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {clientes.map((cliente) => (
                  <tr key={cliente.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Users className="h-5 w-5 text-primary" />
                        </div>
                        <span className="font-bold text-gray-900">{cliente.nome}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm">
                      {cliente.email && <div className="text-gray-600">{cliente.email}</div>}
                      {cliente.slug_dominio ? (
                        <div className="text-xs text-brand-600 font-mono mt-1">{cliente.slug_dominio}.{customDomain}</div>
                      ) : (
                        <div className="text-xs text-gray-400 mt-1 italic">Domínio da Agência ({customDomain})</div>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${cliente.status === 'ativo' ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-500'}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${cliente.status === 'ativo' ? 'bg-emerald-500 animate-pulse' : 'bg-gray-400'}`}></span>
                        {cliente.status === 'ativo' ? 'Ativo' : 'Inativo'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-xs text-gray-400">
                      {formatarData(cliente.data_criacao)}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {cliente.relatorios?.[0]?.id && (
                        <Link href={`${baseUrl}/report/${cliente.relatorios[0].id}`} target="_blank">
                           <Button size="sm" variant="secondary" className="h-9 px-4 text-xs font-bold rounded-lg border-gray-200 hover:text-primary transition-all bg-transparent border">
                             Ver Relatório
                           </Button>
                        </Link>
                      )}
                      <Link href={`/dashboard/links?cliente_id=${cliente.id}`}>
                        <Button size="sm" variant="secondary" className="h-9 px-4 text-xs font-bold rounded-lg border-gray-200 hover:text-primary transition-all">
                          Ver Links
                        </Button>
                      </Link>
                      <Link href={`/dashboard/leads?cliente_id=${cliente.id}`}>
                        <Button size="sm" variant="secondary" className="h-9 px-4 text-xs font-bold rounded-lg border-brand-200 text-brand-700 hover:bg-brand-50 transition-all bg-transparent border">
                          Ver CRM
                        </Button>
                      </Link>
                        <ClienteItemActions cliente={cliente} />
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  )
}
