'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input, TextArea } from '@/components/ui/input'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { schemaCriarLink } from '@/lib/validations'
import { normalizarSlug, gerarUrlWhatsApp, cn, identificarOrigem, gerarUrlIntelLead } from '@/lib/utils'
import { Link2, MessageSquare, Phone, Sparkles, ExternalLink, TrendingUp, Sun, Moon, ArrowRight } from 'lucide-react'
import { PixelHelper } from '@/components/analytics/PixelHelper'

export default function CriarLinkPage() {
  const router = useRouter()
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
  const [erroGeral, setErroGeral] = useState('')
  const [isReviewing, setIsReviewing] = useState(false)
  const [previewDarkMode, setPreviewDarkMode] = useState(true)

  const searchParams = useSearchParams()

  useEffect(() => {
    carregarDados()
  }, [])

  async function carregarDados() {
    try {
      const [clientesResp, agenciaResp] = await Promise.all([
        fetch('/api/clientes'),
        fetch('/api/agencia')
      ])
      
      const clientesData = await clientesResp.json()
      const agenciaData = await agenciaResp.json()

      if (agenciaData.agencia) {
        setAgencia(agenciaData.agencia)
      }

      if (clientesData.clientes) {
        setClientes(clientesData.clientes)
        
        // Auto-selecionar o cliente se vier por parâmetro
        const defaultCliente = searchParams.get('cliente_id')
        if (defaultCliente && clientesData.clientes.find((c: any) => c.id === defaultCliente)) {
          atualizar('cliente_id', defaultCliente)
        }
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    }
  }

  function atualizar(campo: string, valor: any) {
    setForm((prev) => ({ ...prev, [campo]: valor }))
    setErros((prev) => ({ ...prev, [campo]: '' }))
  }

  function gerarSlugAutomatico() {
    if (form.nome_link) {
      const slugNormal = normalizarSlug(form.nome_link)
      const prefix = Math.random().toString(36).substring(2, 5)
      atualizar('slug', `${slugNormal}-${prefix}`)
    }
  }

  const clienteSelecionado = form.cliente_id ? clientes.find(c => c.id === form.cliente_id) : null
  const hostNameSelected = clienteSelecionado 
    ? clienteSelecionado.slug_dominio 
    : (agencia?.slug_dominio || (process.env.NEXT_PUBLIC_APP_URL || 'intellead.com.br').replace(/^https?:\/\//, '').replace(/\/$/, ''))
  const host = hostNameSelected

  const previewUrl = form.numero_whatsapp && form.mensagem
    ? gerarUrlWhatsApp(form.numero_whatsapp, form.mensagem)
    : null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErroGeral('')

    const resultado = schemaCriarLink.safeParse(form)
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

    setIsReviewing(true)
  }

  async function handleConfirmSubmit() {
    setErroGeral('')
    setLoading(true)
    try {
      const resp = await fetch('/api/links', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })

      const data = await resp.json()

      if (!resp.ok) {
        setErroGeral(data.mensagem || 'Erro ao criar link')
        setIsReviewing(false) // volta se houver erro da API
        return
      }

      router.push(`/dashboard/links/${data.id}`)
    } catch {
      setErroGeral('Erro de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  const mensagensExemplo = [
    'Olá! Gostaria de mais informações sobre o produto.',
    'Oi! Tenho interesse no serviço, podemos conversar?',
    'Olá! Gostaria de fazer um orçamento.',
    'Quero saber mais detalhes, por favor.',
  ]

  return (
    <div className={cn("mx-auto space-y-6 animate-fade-in pb-12", isReviewing ? "max-w-5xl" : "max-w-2xl")}>
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {isReviewing ? 'Revise as configurações do seu link' : 'Criar novo link'}
        </h1>
        <p className="text-gray-500 mt-1">
          {isReviewing 
            ? 'Verifique todas as informações e a simulação visual antes de publicar seu canal seguro.' 
            : 'Configure seu link de WhatsApp com mensagem automática'}
        </p>
      </div>

      {erroGeral && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
          {erroGeral}
        </div>
      )}

      {isReviewing ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Coluna Esquerda: Resumo das Configurações */}
          <div className="lg:col-span-6 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Link2 className="h-5 w-5 text-brand-500" />
                  <h2 className="font-semibold text-gray-900">Identificação & URL</h2>
                </div>
              </CardHeader>
              <CardBody className="space-y-4">
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-widest font-black block">Nome do Link</span>
                  <p className="text-sm font-bold text-gray-800 mt-0.5">{form.nome_link}</p>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-widest font-black block">URL de Acesso</span>
                  <div className="mt-1 flex items-center gap-2 rounded-lg bg-brand-50 border border-brand-100 px-3 py-2 text-sm font-bold text-brand-700 break-all">
                    https://{host}/{form.slug}
                  </div>
                </div>
                {form.categoria && (
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase tracking-widest font-black block">Categoria / Organização</span>
                    <p className="text-xs font-semibold text-gray-600 mt-0.5">{form.categoria}</p>
                  </div>
                )}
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
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-widest font-black block">Número de Destino</span>
                  <p className="text-sm font-bold text-gray-800 mt-0.5">{form.numero_whatsapp}</p>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 uppercase tracking-widest font-black block">Mensagem Inicial</span>
                  <div className="mt-1 bg-gray-50 border border-gray-100 rounded-xl p-3 text-sm text-gray-700 whitespace-pre-wrap italic">
                    "{form.mensagem}"
                  </div>
                </div>
                <div className="flex flex-wrap gap-2 pt-2">
                  <span className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border",
                    form.mensagem_contexto ? "bg-brand-50 text-brand-700 border-brand-200" : "bg-gray-100 text-gray-500 border-transparent"
                  )}>
                    <Sparkles className="h-3 w-3" />
                    Msg Inteligente (X1): {form.mensagem_contexto ? 'Ativada' : 'Desativada'}
                  </span>
                  <span className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border",
                    form.captura_leads ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-gray-100 text-gray-500 border-transparent"
                  )}>
                    <TrendingUp className="h-3 w-3" />
                    Página de Captura: {form.captura_leads ? 'Ativada' : 'Desativada'}
                  </span>
                </div>
              </CardBody>
            </Card>

            {/* Pixels de Rastreamento */}
            {(form.pixel_meta_id || form.pixel_google_id) && (
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-amber-500" />
                    <h2 className="font-semibold text-gray-900">Métricas & Pixels</h2>
                  </div>
                </CardHeader>
                <CardBody className="space-y-3">
                  {form.pixel_meta_id && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500 font-medium">Meta Pixel ID</span>
                      <code className="bg-gray-100 px-2 py-0.5 rounded font-black text-gray-700">{form.pixel_meta_id}</code>
                    </div>
                  )}
                  {form.pixel_google_id && (
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-500 font-medium">Google Ads Tag</span>
                      <code className="bg-gray-100 px-2 py-0.5 rounded font-black text-gray-700">{form.pixel_google_id}</code>
                    </div>
                  )}
                </CardBody>
              </Card>
            )}

            {/* Ações */}
            <div className="flex gap-4 justify-end pt-4">
              <Button type="button" variant="ghost" onClick={() => setIsReviewing(false)} disabled={loading}>
                Voltar e Editar
              </Button>
              <Button 
                type="button" 
                onClick={handleConfirmSubmit} 
                loading={loading}
                className="bg-brand-600 hover:bg-brand-700 text-white shadow-lg shadow-brand-100 font-bold px-6 h-11"
              >
                {loading ? 'Publicando...' : 'Confirmar e Publicar Link'}
              </Button>
            </div>
          </div>

          {/* Coluna Direita: Simulador Mobile */}
          <div className="lg:col-span-6 flex flex-col items-center">
            {/* Seletor Tema do Preview (apenas se captura ativa) */}
            {form.captura_leads && (
              <div className="flex justify-between items-center w-full max-w-[280px] mb-3 bg-gray-50 p-1 rounded-xl border border-gray-100">
                <span className="text-[9px] font-bold text-gray-500 uppercase tracking-widest pl-2">Visual do Preview</span>
                <div className="flex gap-1">
                  <button 
                    type="button"
                    onClick={() => setPreviewDarkMode(false)}
                    className={cn(
                      "p-1.5 rounded-lg transition-all",
                      !previewDarkMode ? "bg-white text-yellow-500 shadow-sm" : "text-gray-400 hover:text-gray-600"
                    )}
                  >
                    <Sun className="h-3.5 w-3.5" />
                  </button>
                  <button 
                    type="button"
                    onClick={() => setPreviewDarkMode(true)}
                    className={cn(
                      "p-1.5 rounded-lg transition-all",
                      previewDarkMode ? "bg-[#090D16] text-purple-400 shadow-sm" : "text-gray-400 hover:text-gray-600"
                    )}
                  >
                    <Moon className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}

            {/* Celular Realista */}
            <div className="w-full max-w-[290px] aspect-[9/18.5] rounded-[40px] border-8 border-gray-800 bg-slate-950 shadow-2xl overflow-hidden relative flex flex-col ring-1 ring-black/5">
              {/* Notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-5 bg-gray-800 rounded-b-2xl z-20 flex items-center justify-center">
                <div className="w-10 h-1 bg-gray-950 rounded-full mb-1"></div>
              </div>

              {/* Screen Area */}
              <div className="flex-1 overflow-y-auto pt-5 flex flex-col h-full">
                {form.captura_leads ? (
                  /* Mock da Landing Page */
                  <div className={cn(
                    "flex-1 flex flex-col justify-between p-4 transition-colors duration-300 text-xs",
                    previewDarkMode ? "bg-[#090D16] text-white" : "bg-gray-50 text-gray-900"
                  )}>
                    {/* Header */}
                    <div className="flex justify-between items-center py-1.5 border-b border-gray-800/10">
                      {form.custom_logo_url ? (
                        <img src={form.custom_logo_url} alt="Logo" className="h-4 object-contain" />
                      ) : (
                        <span className="font-black tracking-wider text-[9px] uppercase">
                          INTEL<span className="text-brand-500">LEADS</span>
                        </span>
                      )}
                      <div className="h-4 w-4 rounded-full bg-gray-500/10 flex items-center justify-center">
                        {previewDarkMode ? <Sun className="h-2 w-2 text-yellow-400" /> : <Moon className="h-2 w-2 text-gray-500" />}
                      </div>
                    </div>

                    {/* Form & Text */}
                    <div className="flex-1 flex flex-col justify-center py-3 space-y-3">
                      <div className="text-center space-y-1">
                        <span className="inline-block px-1.5 py-0.5 rounded-full bg-brand-500/10 text-brand-400 text-[7px] font-bold">
                          ✨ Atendimento Seguro
                        </span>
                        <h4 className="font-black text-[11px] leading-tight">
                          {form.custom_title || 'Fale conosco pelo WhatsApp'}
                        </h4>
                        <p className="text-[8px] text-gray-400 max-w-[170px] mx-auto leading-relaxed">
                          {form.custom_description || 'Preencha os dados abaixo de forma rápida para iniciar seu contato...'}
                        </p>
                      </div>

                      {/* Card Form */}
                      <div className={cn(
                        "rounded-xl border p-3 space-y-2.5",
                        previewDarkMode ? "bg-gray-900/30 border-gray-800/80" : "bg-white border-gray-200"
                      )}>
                        <div className="space-y-0.5">
                          <span className="text-[7px] font-bold text-gray-400 uppercase">Nome Completo</span>
                          <div className="h-6 rounded-md border border-gray-700/10 bg-gray-500/5 flex items-center px-2 text-[8px] text-gray-400 select-none">
                            Nome Completo
                          </div>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[7px] font-bold text-gray-400 uppercase">E-mail</span>
                          <div className="h-6 rounded-md border border-gray-700/10 bg-gray-500/5 flex items-center px-2 text-[8px] text-gray-400 select-none">
                            exemplo@email.com
                          </div>
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[7px] font-bold text-gray-400 uppercase">WhatsApp</span>
                          <div className="h-6 rounded-md border border-gray-700/10 bg-gray-500/5 flex items-center px-2 text-[8px] text-gray-400 select-none">
                            (11) 99999-9999
                          </div>
                        </div>

                        <div 
                          style={{ backgroundColor: form.custom_theme_color || '#25D366' }}
                          className="h-8 rounded-lg text-[8px] font-black text-white flex items-center justify-center gap-1 shadow-sm mt-3"
                        >
                          {form.custom_button_text || 'Iniciar Conversa'}
                          <ArrowRight className="h-2.5 w-2.5" />
                        </div>
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="text-center text-[7px] text-gray-500">
                      © IntelLead.
                    </div>
                  </div>
                ) : (
                  /* Mock do Chat WhatsApp */
                  <div className="flex-1 bg-[#E5DDD5] flex flex-col text-[10px] h-full">
                    {/* Header */}
                    <div className="bg-[#075E54] text-white p-2.5 pt-3.5 flex items-center gap-2 shadow-sm">
                      <div className="h-5 w-5 rounded-full bg-teal-800 flex items-center justify-center text-[8px] font-black">
                        WA
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-bold truncate text-[9px]">{form.numero_whatsapp || 'WhatsApp Destino'}</p>
                        <p className="text-[7px] text-teal-100 opacity-90">online</p>
                      </div>
                    </div>

                    {/* Message Area */}
                    <div className="flex-1 p-2 flex flex-col justify-end">
                      <div className="bg-white text-gray-800 p-2 rounded-lg rounded-tr-none self-end max-w-[85%] shadow-sm border border-gray-200/40 flex flex-col">
                        <p className="whitespace-pre-wrap text-[8px] leading-relaxed text-gray-700">
                          {form.mensagem || 'A mensagem aparecerá aqui...'}
                        </p>
                        {form.mensagem_contexto && (
                          <span className="block mt-1.5 pt-1.5 border-t border-gray-100 text-[7px] text-gray-400 italic">
                            [Ref: Origem | Score: 85 | São Paulo - SP]
                          </span>
                        )}
                        <span className="text-[6px] text-gray-400 self-end mt-1">
                          {new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} id="form-criar-link" className="space-y-6">
          {/* Informações básicas */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Link2 className="h-5 w-5 text-brand-500" />
                <h2 className="font-semibold text-gray-900">Informações do link</h2>
              </div>
            </CardHeader>
            <CardBody className="space-y-4">
              <Input
                id="nome-link"
                label="Nome do link"
                placeholder="Ex: Pizzaria do João — Instagram"
                value={form.nome_link}
                onChange={(e) => atualizar('nome_link', e.target.value)}
                error={erros.nome_link}
                hint="Nome interno para identificar o link no dashboard"
                onBlur={gerarSlugAutomatico}
              />

              {/* Destino Contextual: Agência ou Cliente */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Destino do Link
                </label>
                <div className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600 font-medium">
                  {clienteSelecionado ? (
                    <span>
                      Criando para o cliente: <strong>{clienteSelecionado.nome}</strong>
                    </span>
                  ) : (
                    <span>
                      Criando para a agência: <strong>{agencia?.nome_fantasia || 'Geral'}</strong>
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-gray-500">
                  {clienteSelecionado ? 'Os leads capturados irão para o CRM deste cliente.' : 'Os leads capturados irão para o CRM geral da sua agência.'}
                </p>
              </div>

              <div>
                <div className="flex items-end gap-2">
                  <div className="flex-1">
                    <Input
                      id="slug"
                      label="URL personalizada"
                      placeholder="pizza"
                      value={form.slug}
                      onChange={(e) => atualizar('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                      error={erros.slug}
                      hint="Apenas letras minúsculas, números e hífens"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    className="mb-6 h-10 px-3 text-xs flex gap-1 border-gray-200 hover:bg-brand-50"
                    onClick={() => {
                      const prefix = Math.random().toString(36).substring(2, 5)
                      const slugSemPrefixo = form.slug.replace(/-[a-z0-9]{3}$/, '')
                      atualizar('slug', `${slugSemPrefixo || 'link'}-${prefix}`)
                    }}
                    title="Gerar prefixo aleatório para evitar conflitos"
                  >
                    <Sparkles className="h-3 w-3 text-brand-500" />
                    Prefixo
                  </Button>
                </div>
                {form.slug && (
                  <div className="mt-2 flex items-center gap-2 rounded-lg bg-brand-50 px-3 py-2 text-sm">
                    <span className="text-gray-500">Seu link:</span>
                    <span className="font-medium text-brand-700">
                      {host}/<strong>{form.slug}</strong>
                    </span>
                  </div>
                )}
              </div>

              {/* Categoria */}
              <div className="pt-2">
                <Input
                  id="categoria"
                  label="Categoria / Tag"
                  placeholder="Ex: Campanhas de Janeiro, Produto A, Lançamento"
                  value={form.categoria}
                  onChange={(e) => atualizar('categoria', e.target.value)}
                  error={erros.categoria}
                  hint="Use para agrupar e organizar seus links no dashboard"
                />
              </div>
            </CardBody>
          </Card>

          {/* WhatsApp */}
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Phone className="h-5 w-5 text-[#25D366]" />
                <h2 className="font-semibold text-gray-900">Configuração do WhatsApp</h2>
              </div>
            </CardHeader>
            <CardBody className="space-y-4">
              <Input
                id="numero-whatsapp"
                label="Número do WhatsApp"
                placeholder="(11) 99999-9999"
                value={form.numero_whatsapp}
                onChange={(e) => atualizar('numero_whatsapp', e.target.value)}
                error={erros.numero_whatsapp}
                hint="Com DDD. O código do Brasil (+55) é adicionado automaticamente."
                type="tel"
              />

              <div>
                <TextArea
                  id="mensagem"
                  label="Mensagem inicial do cliente"
                  placeholder="Ex: Olá! Gostaria de mais informações sobre o serviço."
                  value={form.mensagem}
                  onChange={(e) => atualizar('mensagem', e.target.value)}
                  error={erros.mensagem}
                  rows={4}
                  hint="⚠️ O rastreamento (Instagram, Google, etc) é feito automaticamente. Use este MESMO link em todas as plataformas! Esta mensagem é apenas para quebrar o gelo."
                />

                {/* Mensagens de exemplo */}
                <div className="mt-3">
                  <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
                    <Sparkles className="h-3 w-3" />
                    Sugestões de mensagem:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {mensagensExemplo.map((msg) => (
                      <button
                        key={msg}
                        type="button"
                        onClick={() => atualizar('mensagem', msg)}
                        className="text-xs border border-gray-200 rounded-lg px-2.5 py-1 text-gray-600 hover:border-brand-300 hover:text-brand-700 hover:bg-brand-50 transition-colors"
                      >
                        {msg.slice(0, 35)}...
                      </button>
                    ))}
                  </div>
                </div>

                {/* Mensagem Inteligente */}
                <div className="pt-4 border-t border-gray-100 mt-6">
                  <label className="flex items-start gap-3 cursor-pointer group">
                    <div className="flex items-center h-5">
                      <input
                        id="mensagem-contexto"
                        type="checkbox"
                        checked={form.mensagem_contexto}
                        onChange={(e) => atualizar('mensagem_contexto', e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                      />
                    </div>
                    <div className="text-sm">
                      <span className="font-bold text-gray-900 group-hover:text-brand-600 transition-colors">Mensagem Inteligente (Pack X1)</span>
                      <p className="text-xs text-gray-500">
                        Anexa automaticamente ao final da mensagem: <strong>Score de Intenção, Origem (Instagram/Google) e Localização</strong>.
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
                        onChange={(e) => atualizar('captura_leads', e.target.checked)}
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
              </div>
            </CardBody>
          </Card>

          {/* Preview */}
          {previewUrl && (
            <Card className="border-brand-200 bg-brand-50/30">
              <CardHeader className="border-brand-100">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5 text-brand-500" />
                  <h2 className="font-semibold text-gray-900">Preview do link WhatsApp</h2>
                </div>
              </CardHeader>
              <CardBody>
                <div className="bg-white rounded-xl border border-brand-200 p-4">
                  <p className="text-xs text-gray-400 mb-1">https://{host}/{form.slug || 'exemplo'}</p>
                  <div className="inline-block bg-[#DCF8C6] rounded-xl rounded-tl-none px-4 py-2.5 text-sm text-gray-800 max-w-xs whitespace-pre-wrap">
                    {form.mensagem || 'A mensagem aparecerá aqui...'}
                    {form.mensagem_contexto && (
                      <span className="block mt-2 pt-2 border-t border-[#bed9aa] text-[10px] text-gray-600 italic">
                        [Ref: Instagram | Score: 85 | São Paulo - SP]
                      </span>
                    )}
                  </div>
                </div>
                <a
                  href={previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-1.5 text-xs text-brand-600 hover:text-brand-700 font-medium"
                >
                  <ExternalLink className="h-3 w-3" />
                  Testar link no WhatsApp
                </a>
              </CardBody>
            </Card>
          )}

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

          {/* Botões */}
          <div className="flex gap-3 justify-end">
            <Button type="button" variant="ghost" onClick={() => router.back()}>
              Cancelar
            </Button>
            <Button type="submit" loading={loading} id="btn-salvar-link">
              {loading ? 'Validando...' : 'Revisar Link'}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
