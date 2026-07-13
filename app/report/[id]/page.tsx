import { cookies, headers } from 'next/headers'
import { createServerSupabaseClient } from '@/lib/supabase'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Lock, BarChart, Sparkles } from 'lucide-react'
import PasswordForm from './PasswordForm'
import type { Metadata } from 'next'

export const dynamic = 'force-dynamic'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params
  const supabase = createServerSupabaseClient()
  
  const { data: relatorio } = await supabase
    .from('relatorios')
    .select('clientes(nome, agencias(nome_fantasia))')
    .eq('id', id)
    .single()

  const cliente = relatorio?.clientes as any
  const agenciaNome = cliente?.agencias?.nome_fantasia || 'Dashboard'

  return {
    title: `Relatório de Performance — ${agenciaNome}`,
    description: 'Relatório gerado automaticamente por Inteligência Artificial.'
  }
}

export default async function ReportPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = createServerSupabaseClient()

  // Buscar relatório bypassando RLS, pois a visualização é pública se tiver a senha
  // Como usamos a chave de serviço (createServerSupabaseClient já usa), conseguimos ler tudo.
  const { data: relatorio } = await supabase
    .from('relatorios')
    .select(`
      *,
      clientes (
        id, nome,
        agencias (
          nome_fantasia, logo_url, cor_primaria
        )
      )
    `)
    .eq('id', id)
    .single()

  if (!relatorio || !relatorio.is_active) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 p-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900">Relatório não encontrado</h1>
          <p className="text-gray-500 mt-2">Este link pode ter expirado ou foi desativado.</p>
        </div>
      </div>
    )
  }

  // Se o relatório existe, ele é sempre público (sem senha)

  const cliente = relatorio.clientes as any
  const agencia = cliente?.agencias
  const corPrimaria = agencia?.cor_primaria || '#25D366'
  const logoUrl = agencia?.logo_url

  // Se tem acesso, buscar métricas agregadas dos links desse cliente
  const { data: links } = await supabase
    .from('links')
    .select('id, nome_link, cliques(count)')
    .eq('cliente_id', cliente.id)

  const totalLinks = links?.length || 0
  const totalCliques = links?.reduce((acc, link: any) => acc + (link.cliques?.[0]?.count || 0), 0) || 0

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900" style={{ '--primary-color': corPrimaria } as any}>
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {logoUrl ? (
              <img src={logoUrl} alt={agencia?.nome_fantasia} className="h-16 object-contain" />
            ) : (
              <span className="font-bold text-xl">{agencia?.nome_fantasia || 'Dashboard'}</span>
            )}
          </div>
          <div className="text-right">
            <p className="text-xs text-gray-500 uppercase tracking-wider font-bold">Cliente</p>
            <p className="font-semibold">{cliente.nome}</p>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="mb-8">
          <h1 className="text-3xl font-bold">Relatório de Performance</h1>
          <p className="text-gray-500 mt-2">Visão geral dos resultados de campanhas e rastreamento.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card>
            <CardBody className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                <BarChart className="h-6 w-6 text-primary" />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">{totalCliques}</p>
                <p className="text-sm font-medium text-gray-500">Cliques rastreados</p>
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
                <Sparkles className="h-6 w-6 text-blue-500" />
              </div>
              <div>
                <p className="text-3xl font-bold text-gray-900">{totalLinks}</p>
                <p className="text-sm font-medium text-gray-500">Links monitorados</p>
              </div>
            </CardBody>
          </Card>
        </div>

        {relatorio.analise_ia && (
          <Card className="border-primary/20 shadow-md">
            <CardHeader className="bg-primary/5 border-b border-primary/10">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                <h3 className="font-bold text-gray-900">Análise da Inteligência Artificial</h3>
              </div>
            </CardHeader>
            <CardBody className="p-6">
              <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap">
                {relatorio.analise_ia}
              </div>
            </CardBody>
          </Card>
        )}
      </main>
    </div>
  )
}
