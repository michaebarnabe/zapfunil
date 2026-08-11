'use client'

import { useState, useEffect, use } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input, TextArea } from '@/components/ui/input'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { schemaCriarLinkObject } from '@/lib/validations'
import { toast } from 'sonner'
import { normalizarSlug, gerarUrlIntelLead } from '@/lib/utils'
import { Link2, Phone, Save, ArrowLeft, Trash2, Sparkles, AlertTriangle, TrendingUp } from 'lucide-react'
import { PixelHelper } from '@/components/analytics/PixelHelper'

function gerarPrefixoAleatorio(): string {
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    const array = new Uint8Array(2)
    crypto.getRandomValues(array)
    return Array.from(array)
      .map(b => b.toString(36).padStart(2, '0'))
      .join('')
      .substring(0, 3)
  }
  return Math.random().toString(36).substring(2, 5)
}

interface PageProps {
  params: Promise<{ id: string }>
}

export default function EditarLinkPage({ params }: PageProps) {
  const router = useRouter()
  // Next.js 15: params é uma Promise
  const resolvedParams = use(params)
  const id = resolvedParams.id
  
  const [form, setForm] = useState({
    nome_link: '',
    slug: '',
    numero_whatsapp: '',
    mensagem: '',
    categoria: '',
    pixel_meta_id: '',
    pixel_meta_token: '',
    pixel_google_id: '',
    mensagem_contexto: false,
    captura_leads: false,
    custom_logo_url: '',
    custom_title: '',
    custom_description: '',
    custom_button_text: '',
    custom_theme_color: '',
    cliente_id: '',
  })
  const [clientes, setClientes] = useState<{ id: string, nome: string, slug_dominio: string }[]>([])
  const [agencia, setAgencia] = useState<{ nome_fantasia: string, slug_dominio: string } | null>(null)
  const [erros, setErros] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [excluindo, setExcluindo] = useState(false)
  const [fetching, setFetching] = useState(true)
  const [erroGeral, setErroGeral] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [initialSlug, setInitialSlug] = useState('')
  const [initialClienteId, setInitialClienteId] = useState('')

  useEffect(() => {
    async function carregarLink() {
      try {
        const [resp, clientesRes, agenciaRes] = await Promise.all([
          fetch(`/api/links/${id}`),
          fetch('/api/clientes'),
          fetch('/api/agencia')
        ])

        if (!resp.ok) throw new Error('Falha ao carregar')
        const data = await resp.json()
        
        if (clientesRes.ok) {
          const clientesData = await clientesRes.json()
          if (clientesData.clientes) {
            setClientes(clientesData.clientes)
          }
        }

        if (agenciaRes.ok) {
          const agenciaData = await agenciaRes.json()
          if (agenciaData.agencia) {
            setAgencia(agenciaData.agencia)
          }
        }

        setForm({
          nome_link: data.nome_link,
          slug: data.slug,
          numero_whatsapp: data.numero_whatsapp,
          mensagem: data.mensagem,
          categoria: data.categoria || '',
          pixel_meta_id: data.pixel_meta_id || '',
          pixel_meta_token: data.pixel_meta_token || '',
          pixel_google_id: data.pixel_google_id || '',
          mensagem_contexto: !!data.mensagem_contexto,
          captura_leads: !!data.captura_leads,
          custom_logo_url: data.custom_logo_url || '',
          custom_title: data.custom_title || '',
          custom_description: data.custom_description || '',
          custom_button_text: data.custom_button_text || '',
          custom_theme_color: data.custom_theme_color || '',
          cliente_id: data.cliente_id || '',
        })
        setInitialSlug(data.slug)
        setInitialClienteId(data.cliente_id || '')
      } catch (err) {
        setErroGeral('Não foi possível carregar os dados do link. Verifique se ele ainda existe.')
      } finally {
        setFetching(false)
      }
    }
    if (id) carregarLink()
  }, [id])

  function atualizar(campo: string, valor: any) {
    setForm((prev) => ({ ...prev, [campo]: valor }))
    setErros((prev) => ({ ...prev, [campo]: '' }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErroGeral('')

    const resultado = schemaCriarLinkObject.safeParse(form)
    if (!resultado.success) {
      console.error('[VALIDATION FAILED]', resultado.error.format())
      const fieldErrors: Record<string, string> = {}
      resultado.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[String(err.path[0])] = err.message
      })
      setErros(fieldErrors)
      setErroGeral('Por favor, corrija os erros sinalizados em vermelho no formulário.')
      return
    }

    const slugAlterado = form.slug !== initialSlug
    // Se quiser validar algo especifico do domínio agora dependerá do cliente,
    // mas slug deve continuar sendo único globalmente.

    setLoading(true)
    try {
      const resp = await fetch(`/api/links/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      if (!resp.ok) {
        const data = await resp.json()
        setErroGeral(data.mensagem || 'Erro ao atualizar link')
        return
      }

      router.push(`/dashboard/links/${id}`)
      router.refresh()
    } catch {
      setErroGeral('Erro de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  async function handleExcluir() {
    setExcluindo(true)
    setErroGeral('')

    try {
      console.log('Solicitando exclusão do link:', id)
      
      const resp = await fetch(`/api/links/${id}`, { 
        method: 'DELETE',
        // Removido Content-Type pois não há body no DELETE
      })
      
      const data = await resp.json()
      
      if (!resp.ok) {
        throw new Error(data.mensagem || 'Falha ao processar exclusão no servidor')
      }

      // Redirecionamento suave usando o router do Next.js
      router.push('/dashboard/links')
      router.refresh()
    } catch (err: any) {
      console.error('Erro na interface ao excluir:', err)
      setErroGeral(err.message || 'Não foi possível excluir o link. Verifique sua conexão.')
      setExcluindo(false)
    }

  }

  if (fetching) return <div className="p-12 text-center text-gray-500 animate-pulse">Buscando configurações do link...</div>

  const clienteSelecionado = form.cliente_id ? clientes.find(c => c.id === form.cliente_id) : null
  let host = ''
  try {
    const previewUrl = gerarUrlIntelLead('dummy', clienteSelecionado?.slug_dominio, agencia?.slug_dominio)
    host = new URL(previewUrl).host
  } catch (e) {
    host = 'intellead.com.br'
  }

  return (
    <div className="max-w-2xl mx-auto space-y-8 animate-fade-in pb-20">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Editar link</h1>
          <p className="text-gray-500 text-sm">Atualize ou remova este redirecionamento</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {erroGeral && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600 flex gap-2 items-center">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            {erroGeral}
          </div>
        )}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Link2 className="h-5 w-5 text-brand-500" />
              <h2 className="font-semibold text-gray-900">Configurações Gerais</h2>
            </div>
          </CardHeader>
          <CardBody className="space-y-4">
            <Input
              id="nome-link"
              label="Nome do link"
              value={form.nome_link}
              onChange={(e) => atualizar('nome_link', e.target.value)}
              error={erros.nome_link}
            />

            <div>
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Input
                    id="slug"
                    label="URL personalizada"
                    value={form.slug}
                    onChange={(e) => atualizar('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                    error={erros.slug}
                    hint={`Seu link será: https://${host}/${form.slug}`}
                  />
                </div>
                <Button 
                  type="button" 
                  variant="secondary" 
                  className="mb-6 h-10 px-3 text-xs flex gap-1 border-gray-200 hover:bg-brand-50"
                  onClick={() => {
                    const prefix = gerarPrefixoAleatorio()
                    const slugSemPrefixo = form.slug.replace(/-[a-z0-9]{3}$/, '')
                    atualizar('slug', `${slugSemPrefixo || 'link'}-${prefix}`)
                  }}
                >
                  <Sparkles className="h-3 w-3 text-brand-500" />
                  + Prefixo
                  </Button>
                </div>
              </div>

              {/* Destino Contextual: Agência ou Cliente */}
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Destino do Link
                </label>
                <div className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600 font-medium">
                  {clienteSelecionado ? (
                    <span>
                      Criado para o cliente: <strong>{clienteSelecionado.nome}</strong>
                    </span>
                  ) : (
                    <span>
                      Criado para a agência: <strong>{agencia?.nome_fantasia || 'Geral'}</strong>
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  {clienteSelecionado ? 'Os leads capturados irão para o CRM deste cliente.' : 'Os leads capturados irão para o CRM geral da sua agência.'}
                </p>
              </div>
          </CardBody>
        </Card>

        {/* Categoria */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-4 w-4 text-brand-500" />
              <h2 className="font-semibold text-gray-900">Organização</h2>
            </div>
          </CardHeader>
          <CardBody>
            <Input
              id="categoria"
              label="Categoria / Tag"
              placeholder="Ex: Campanhas de Janeiro, Produto A, Lançamento"
              value={form.categoria}
              onChange={(e) => atualizar('categoria', e.target.value)}
              error={erros.categoria}
              hint="Use para agrupar e organizar seus links no dashboard"
            />
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Phone className="h-5 w-5 text-[#25D366]" />
              <h2 className="font-semibold text-gray-900">Destino WhatsApp</h2>
            </div>
          </CardHeader>
          <CardBody className="space-y-4">
            <Input
              id="numero-whatsapp"
              label="Número do WhatsApp"
              value={form.numero_whatsapp}
              onChange={(e) => atualizar('numero_whatsapp', e.target.value)}
              error={erros.numero_whatsapp}
            />

            <TextArea
              id="mensagem"
              label="Mensagem inicial do cliente"
              placeholder="Ex: Olá! Gostaria de mais informações sobre o serviço."
              value={form.mensagem}
              onChange={(e) => atualizar('mensagem', e.target.value)}
              error={erros.mensagem}
              rows={4}
              hint="⚠️ O rastreamento de origens é feito automaticamente. Use este MESMO link em todas as plataformas! Esta mensagem é apenas para quebrar o gelo."
            />

            {/* Mensagem Inteligente */}
            <div className="pt-4 border-t border-gray-100 mt-6">
              <label className="flex items-start gap-3 cursor-pointer group">
                <div className="flex items-center h-5">
                  <input
                    id="mensagem-contexto"
                    type="checkbox"
                    checked={form.mensagem_contexto}
                    onChange={(e) => setForm(prev => ({ ...prev, mensagem_contexto: e.target.checked }))}
                    className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                  />
                </div>
                <div className="text-sm">
                  <span className="font-bold text-gray-900 group-hover:text-brand-600 transition-colors">Mensagem Inteligente (Pack X1)</span>
                  <p className="text-xs text-gray-500">
                    Anexa ao final da mensagem: <strong>Score, Origem e Localização</strong>.
                  </p>
                  <div className="mt-2 py-1.5 px-2.5 bg-brand-50 rounded-lg border border-brand-100 inline-block">
                     <p className="text-[10px] text-brand-700 italic">
                        Ex: "... [Ref: Instagram/Google/Site | Score: 85 | São Paulo - SP]"
                     </p>
                  </div>
                </div>
              </label>
            </div>

            {/* Captura de Leads */}
            <div className="pt-4 border-t border-gray-100 mt-4">
              <label className="flex items-start gap-3 cursor-pointer group">
                <div className="flex items-center h-5">
                  <input
                    id="captura-leads"
                    type="checkbox"
                    checked={form.captura_leads}
                    onChange={(e) => setForm(prev => ({ ...prev, captura_leads: e.target.checked }))}
                    className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                  />
                </div>
                <div className="text-sm">
                  <span className="font-bold text-gray-900 group-hover:text-brand-600 transition-colors">Captura de Leads Inteligente</span>
                  <p className="text-xs text-gray-500">
                    Apresenta uma página de captura antes de ir para o WhatsApp para coletar <strong>Nome, E-mail e Telefone</strong> do visitante.
                  </p>
                  <div className="mt-2 py-1.5 px-2.5 bg-amber-50 rounded-lg border border-amber-100 inline-block">
                     <p className="text-[10px] text-amber-800 font-medium">
                        ⭐ Altamente recomendado para enriquecer seus leads e integrá-los ao CRM.
                     </p>
                  </div>
                </div>
              </label>
            </div>
          </CardBody>
        </Card>

        {/* Aparência */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              <h2 className="font-semibold text-gray-900">Aparência da Página de Captura</h2>
              <span className="ml-auto text-[10px] font-bold bg-purple-50 border border-purple-200 text-purple-600 px-2 py-0.5 rounded-full uppercase tracking-tight">Opcional</span>
            </div>
          </CardHeader>
          <CardBody className="space-y-4">
            <p className="text-xs text-gray-400">Personalize a página de captura para combinar com a identidade visual do seu negócio.</p>
            
            <Input
              id="custom-logo"
              label="URL da Logo"
              placeholder="Ex: https://meusite.com/logo.png"
              value={form.custom_logo_url}
              onChange={(e) => atualizar('custom_logo_url', e.target.value)}
              error={erros.custom_logo_url}
              hint="Cole o link (URL) direto para a imagem da sua logo"
            />
            
            <Input
              id="custom-title"
              label="Título Principal"
              placeholder="Ex: Fale conosco pelo WhatsApp"
              value={form.custom_title}
              onChange={(e) => atualizar('custom_title', e.target.value)}
              error={erros.custom_title}
            />

            <TextArea
              id="custom-description"
              label="Descrição"
              placeholder="Ex: Preencha os dados abaixo de forma rápida..."
              value={form.custom_description}
              onChange={(e) => atualizar('custom_description', e.target.value)}
              error={erros.custom_description}
              rows={2}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                id="custom-btn-text"
                label="Texto do Botão"
                placeholder="Ex: Iniciar Conversa"
                value={form.custom_button_text}
                onChange={(e) => atualizar('custom_button_text', e.target.value)}
                error={erros.custom_button_text}
              />
              <Input
                id="custom-theme-color"
                label="Cor do Botão (HEX)"
                placeholder="Ex: #25D366"
                value={form.custom_theme_color}
                onChange={(e) => atualizar('custom_theme_color', e.target.value)}
                error={erros.custom_theme_color}
                hint="Código HEX da cor (incluindo o #)"
              />
            </div>
          </CardBody>
        </Card>

        {/* Pixel de Rastreamento */}
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-amber-500" />
              <h2 className="font-semibold text-gray-900">Pixels de Rastreamento</h2>
              <span className="ml-auto text-[10px] font-bold bg-amber-50 border border-amber-200 text-amber-600 px-2 py-0.5 rounded-full uppercase tracking-tight">Opcional</span>
            </div>
          </CardHeader>
          <CardBody className="space-y-4">
            <p className="text-xs text-gray-400">Cole seus IDs de pixel para disparar eventos de conversão antes de abrir o WhatsApp. Ideal para otimizar campanhas de tráfego pago.</p>
            <Input
              id="pixel-meta"
              label="Pixel do Meta (Facebook/Instagram)"
              placeholder="Ex: 1234567890123456"
              value={form.pixel_meta_id}
              onChange={(e) => atualizar('pixel_meta_id', e.target.value)}
              hint="Apenas o ID numérico do Pixel, encontrado no Gerenciador de Eventos"
            />
            <Input
              id="pixel-meta-token"
              label="Token do Conversions API (CAPI) - Opcional mas Recomendado"
              placeholder="Ex: EAAGm0PX4ZCpwBA..."
              value={form.pixel_meta_token}
              onChange={(e) => atualizar('pixel_meta_token', e.target.value)}
              hint="Garante disparo server-side perfeito driblando AdBlockers (Gerado nas conf. do Pixel)"
            />
            <PixelHelper idValue={form.pixel_meta_id} type="meta" />

            <Input
              id="pixel-google"
              label="Tag do Google Ads (Conversion ID)"
              placeholder="Ex: AW-1234567890"
              value={form.pixel_google_id}
              onChange={(e) => atualizar('pixel_google_id', e.target.value)}
              hint="Encontrado no código de conversão: gtag('config', 'AW-XXXXXXXXXX')"
            />
            <PixelHelper idValue={form.pixel_google_id} type="google" />
          </CardBody>
        </Card>

        <div className="flex gap-3 justify-end">
          <Button type="button" variant="ghost" onClick={() => router.back()}>
            Cancelar
          </Button>
          <Button type="submit" loading={loading} id="btn-salvar-edicao">
            <Save className="h-4 w-4" />
            Salvar alterações
          </Button>
        </div>
      </form>

      {/* Zona de Perigo */}
      <div className="pt-12 border-t border-gray-200">
        <div className="mb-4">
           <h3 className="text-lg font-bold text-gray-900">Zona de Perigo</h3>
           <p className="text-sm text-gray-500 underline decoration-red-200">Atenção com as ações abaixo</p>
        </div>
        
        <Card className="border-red-200 bg-red-50/30 overflow-hidden shadow-sm">
          <CardBody className="p-6">
             <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div className="flex gap-3">
                   <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                      <Trash2 className="h-5 w-5 text-red-600" />
                   </div>
                   <div>
                      <p className="font-bold text-red-900">Excluir este link permanentemente</p>
                      <p className="text-xs text-red-700 mt-1 max-w-md leading-relaxed">
                         Ao excluir, o link <strong>https://{host}/{form.slug}</strong> deixará de funcionar imediatamente e todos os relatórios de cliques serão apagados para sempre.
                      </p>
                   </div>
                </div>
                <Button 
                  type="button" 
                  onClick={() => setShowModal(true)} 
                  className="bg-red-600 hover:bg-red-700 text-white border-transparent shadow-md shadow-red-200"
                  id="btn-excluir-link-real"
                >
                  Excluir agora
                </Button>
             </div>
          </CardBody>
        </Card>
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-8 shadow-2xl space-y-6">
            <div className="flex items-center gap-4 text-red-600">
              <div className="h-12 w-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h2 className="text-xl font-bold text-gray-900">Atenção: Ação Irreversível</h2>
            </div>
            
            <p className="text-gray-600">
              Ao excluir o link <strong>https://{host}/{form.slug}</strong>, você perderá <strong>para sempre</strong> todos os leads, registros de cliques e inteligência associada exclusivamente a ele.
            </p>
            
            <div className="bg-brand-50 border border-brand-100 rounded-xl p-4">
              <p className="text-sm text-brand-800 font-medium flex items-start gap-2">
                <Sparkles className="h-5 w-5 flex-shrink-0 mt-0.5" />
                <span>Recomendamos fortemente ir ao Dashboard e <strong>Pausar o link</strong> em vez de excluí-lo. Assim ele para de redirecionar, mas você não perde seu histórico de dados!</span>
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-4">
              <Button 
                type="button" 
                variant="ghost"
                className="w-full"
                onClick={() => setShowModal(false)}
                disabled={excluindo}
              >
                Cancelar e Manter Dados
              </Button>
              <Button 
                type="button" 
                loading={excluindo}
                className="w-full bg-red-600 hover:bg-red-700 text-white border-transparent"
                onClick={handleExcluir}
              >
                Sim, excluir permanentemente
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  )
}
