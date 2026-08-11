'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input, TextArea } from '@/components/ui/input'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { schemaCriarLink } from '@/lib/validations'
import { normalizarSlug, gerarUrlWhatsApp, cn, gerarUrlIntelLead } from '@/lib/utils'
import { Link2, MessageSquare, Phone, Sparkles, TrendingUp, ArrowRight, CheckCircle2 } from 'lucide-react'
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

export default function CriarLinkPage() {
  const router = useRouter()
  const searchParams = useSearchParams()

  const [currentStep, setCurrentStep] = useState(1)
  const totalSteps = 4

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

      if (agenciaData.agencia) setAgencia(agenciaData.agencia)
      if (clientesData.clientes) {
        setClientes(clientesData.clientes)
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
    if (form.nome_link && !form.slug) {
      const slugNormal = normalizarSlug(form.nome_link)
      const prefix = gerarPrefixoAleatorio()
      atualizar('slug', `${slugNormal}-${prefix}`)
    }
  }

  const clienteSelecionado = form.cliente_id ? clientes.find(c => c.id === form.cliente_id) : null
  let host = ''
  try {
    const previewUrl = gerarUrlIntelLead('dummy', clienteSelecionado?.slug_dominio, agencia?.slug_dominio)
    host = new URL(previewUrl).host
  } catch (e) {
    host = 'intellead.com.br'
  }
  const previewUrl = form.numero_whatsapp && form.mensagem
    ? gerarUrlWhatsApp(form.numero_whatsapp, form.mensagem)
    : null

  const mensagensExemplo = [
    'Olá! Gostaria de mais informações sobre o produto.',
    'Oi! Tenho interesse no serviço, podemos conversar?',
    'Olá! Gostaria de fazer um orçamento.',
    'Quero saber mais detalhes, por favor.',
  ]

  // Validação por step
  function validarStep() {
    setErros({})
    setErroGeral('')
    let isValid = true
    const newErrors: Record<string, string> = {}

    if (currentStep === 1) {
      if (!form.nome_link) { newErrors.nome_link = 'Obrigatório'; isValid = false }
      if (!form.slug) { newErrors.slug = 'Obrigatório'; isValid = false }
      if (!form.numero_whatsapp) { newErrors.numero_whatsapp = 'Obrigatório'; isValid = false }
    } else if (currentStep === 2) {
      if (!form.mensagem) { newErrors.mensagem = 'Obrigatório'; isValid = false }
    }

    if (!isValid) {
      setErros(newErrors)
      setErroGeral('Preencha os campos obrigatórios antes de prosseguir.')
    }
    return isValid
  }

  function nextStep() {
    if (validarStep()) {
      setCurrentStep(prev => Math.min(prev + 1, totalSteps))
      window.scrollTo(0, 0)
    }
  }

  function prevStep() {
    setCurrentStep(prev => Math.max(prev - 1, 1))
    window.scrollTo(0, 0)
  }

  async function handleConfirmSubmit() {
    setErroGeral('')
    
    // Validação final usando o schema do Zod
    const resultado = schemaCriarLink.safeParse(form)
    if (!resultado.success) {
      console.error('[VALIDATION FAILED]', resultado.error.format())
      setErroGeral('Existem erros de validação nos passos anteriores.')
      return
    }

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
        return
      }

      router.push(`/dashboard/links/${data.id}`)
    } catch {
      setErroGeral('Erro de conexão. Tente novamente.')
    } finally {
      setLoading(false)
    }
  }

  const stepTitles = [
    "Identificação & Destino",
    "Experiência do Lead",
    "SEO & Aparência",
    "Métricas & Revisão"
  ]

  return (
    <div className={cn("mx-auto space-y-6 animate-fade-in pb-12", currentStep === 4 ? "max-w-5xl" : "max-w-2xl")}>
      {/* Header & Stepper */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Criar novo link
        </h1>
        <p className="text-gray-500 mt-1">
          Configure seu canal de WhatsApp seguro passo a passo
        </p>

        {/* Barra de Progresso Visual */}
        <div className="mt-8 mb-8">
          <div className="flex items-center justify-between relative">
            {/* Linha de fundo */}
            <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 rounded-full z-0"></div>
            {/* Linha preenchida */}
            <div 
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-brand-500 rounded-full z-0 transition-all duration-300"
              style={{ width: `${((currentStep - 1) / (totalSteps - 1)) * 100}%` }}
            ></div>
            
            {stepTitles.map((title, index) => {
              const stepNum = index + 1
              const isActive = currentStep === stepNum
              const isPast = currentStep > stepNum
              
              return (
                <div key={stepNum} className="relative z-10 flex flex-col items-center">
                  <div 
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-colors bg-white",
                      isActive ? "border-brand-500 text-brand-600 shadow-sm" : 
                      isPast ? "border-brand-500 bg-brand-500 text-white shadow-sm" : "border-gray-200 text-gray-400"
                    )}
                  >
                    {isPast ? <CheckCircle2 className="h-4 w-4" /> : stepNum}
                  </div>
                  <span className={cn(
                    "absolute -bottom-6 text-[10px] whitespace-nowrap font-medium",
                    isActive ? "text-brand-700 font-bold" : isPast ? "text-gray-600" : "text-gray-400"
                  )}>
                    {title}
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      {erroGeral && (
        <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600 shadow-sm">
          {erroGeral}
        </div>
      )}

      {/* ========== STEP 1: Identificação & Destino ========== */}
      {currentStep === 1 && (
        <div className="space-y-6 animate-fade-in">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Link2 className="h-5 w-5 text-brand-500" />
                <h2 className="font-semibold text-gray-900">Identificação Básica</h2>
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Destino do Link
                </label>
                <div className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-600 font-medium">
                  {clienteSelecionado ? (
                    <span>Criando para o cliente: <strong>{clienteSelecionado.nome}</strong></span>
                  ) : (
                    <span>Criando para a agência: <strong>{agencia?.nome_fantasia || 'Geral'}</strong></span>
                  )}
                </div>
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
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    className="mb-6 h-10 px-3 text-xs flex gap-1 border-gray-200 hover:bg-brand-50"
                    onClick={() => {
                      const prefix = gerarPrefixoAleatorio()
                      const slugSemPrefixo = form.slug.replace(/-[a-z0-9]{3}$/, '')
                      atualizar('slug', `${slugSemPrefixo || 'link'}-${prefix}`)
                    }}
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

              <Input
                id="categoria"
                label="Categoria / Tag"
                placeholder="Ex: Campanhas de Janeiro"
                value={form.categoria}
                onChange={(e) => atualizar('categoria', e.target.value)}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <Phone className="h-5 w-5 text-[#25D366]" />
                <h2 className="font-semibold text-gray-900">Número do WhatsApp</h2>
              </div>
            </CardHeader>
            <CardBody>
              <Input
                id="numero-whatsapp"
                label="Número de Destino"
                placeholder="(11) 99999-9999"
                value={form.numero_whatsapp}
                onChange={(e) => atualizar('numero_whatsapp', e.target.value)}
                error={erros.numero_whatsapp}
                type="tel"
                hint="Com DDD. O código do Brasil (+55) é adicionado automaticamente."
              />
            </CardBody>
          </Card>
        </div>
      )}

      {/* ========== STEP 2: Experiência do Lead ========== */}
      {currentStep === 2 && (
        <div className="space-y-6 animate-fade-in">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-brand-500" />
                <h2 className="font-semibold text-gray-900">Mensagem Inicial</h2>
              </div>
            </CardHeader>
            <CardBody className="space-y-4">
              <TextArea
                id="mensagem"
                label="Mensagem que o cliente enviará para você"
                placeholder="Ex: Olá! Gostaria de mais informações sobre o serviço."
                value={form.mensagem}
                onChange={(e) => atualizar('mensagem', e.target.value)}
                error={erros.mensagem}
                rows={4}
              />
              <div className="mt-2">
                <p className="text-xs text-gray-400 mb-2">Sugestões:</p>
                <div className="flex flex-wrap gap-2">
                  {mensagensExemplo.map((msg) => (
                    <button
                      key={msg}
                      type="button"
                      onClick={() => atualizar('mensagem', msg)}
                      className="text-xs border border-gray-200 rounded-lg px-2.5 py-1 text-gray-600 hover:border-brand-300 hover:text-brand-700 hover:bg-brand-50 transition-colors shadow-sm"
                    >
                      {msg.slice(0, 35)}...
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-gray-100 mt-6">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <div className="flex items-center h-5">
                    <input
                      type="checkbox"
                      checked={form.mensagem_contexto}
                      onChange={(e) => atualizar('mensagem_contexto', e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                    />
                  </div>
                  <div className="text-sm">
                    <span className="font-bold text-gray-900 group-hover:text-brand-600 transition-colors">Mensagem Inteligente (Pack X1)</span>
                    <p className="text-xs text-gray-500 mt-1">Anexa automaticamente Origem, Localização e Score de Intenção no final da mensagem.</p>
                  </div>
                </label>
              </div>

              <div className="pt-4 border-t border-gray-100 mt-4">
                <label className="flex items-start gap-3 cursor-pointer group">
                  <div className="flex items-center h-5">
                    <input
                      type="checkbox"
                      checked={form.captura_leads}
                      onChange={(e) => atualizar('captura_leads', e.target.checked)}
                      className="h-4 w-4 rounded border-gray-300 text-brand-600 focus:ring-brand-500"
                    />
                  </div>
                  <div className="text-sm">
                    <span className="font-bold text-gray-900 group-hover:text-brand-600 transition-colors">Página de Captura Intermediária</span>
                    <p className="text-xs text-gray-500 mt-1">Coleta Nome, E-mail e Telefone antes de enviar o lead pro WhatsApp (Enriquece o CRM).</p>
                  </div>
                </label>
              </div>
            </CardBody>
          </Card>
        </div>
      )}

      {/* ========== STEP 3: SEO & Aparência ========== */}
      {currentStep === 3 && (
        <div className="space-y-6 animate-fade-in">
          {form.captura_leads ? (
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-purple-500" />
                  <h2 className="font-semibold text-gray-900">Personalizar Página de Captura</h2>
                </div>
              </CardHeader>
              <CardBody className="space-y-4">
                <Input
                  label="URL da Logo"
                  value={form.custom_logo_url}
                  onChange={(e) => atualizar('custom_logo_url', e.target.value)}
                  placeholder="https://sua-empresa.com/logo.png"
                  hint="Opcional. Se não preenchido, usará a logo da agência/cliente."
                />
                <Input
                  label="Título Principal"
                  value={form.custom_title}
                  onChange={(e) => atualizar('custom_title', e.target.value)}
                  placeholder="Ex: Fale com nossos consultores"
                />
                <TextArea
                  label="Descrição"
                  value={form.custom_description}
                  onChange={(e) => atualizar('custom_description', e.target.value)}
                  rows={2}
                  placeholder="Preencha rapidamente para ser atendido..."
                />
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Texto do Botão"
                    value={form.custom_button_text}
                    onChange={(e) => atualizar('custom_button_text', e.target.value)}
                    placeholder="Iniciar Conversa"
                  />
                  <Input
                    label="Cor do Botão (HEX)"
                    value={form.custom_theme_color}
                    onChange={(e) => atualizar('custom_theme_color', e.target.value)}
                    placeholder="#25D366"
                  />
                </div>
              </CardBody>
            </Card>
          ) : (
            <div className="text-center p-8 bg-gray-50 rounded-xl border border-gray-200">
              <div className="mx-auto w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-3 text-gray-400">
                 <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="font-semibold text-gray-700">Página de Captura Desativada</h3>
              <p className="text-sm text-gray-500 mt-2">O lead irá direto para o WhatsApp sem passar por uma tela customizada.<br/>Nenhuma configuração de aparência é necessária aqui.</p>
              <Button type="button" variant="secondary" className="mt-6" onClick={() => atualizar('captura_leads', true)}>
                Ativar Página de Captura
              </Button>
            </div>
          )}
        </div>
      )}

      {/* ========== STEP 4: Métricas & Revisão ========== */}
      {currentStep === 4 && (
        <div className="space-y-6 animate-fade-in grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          <div className="lg:col-span-6 space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-amber-500" />
                  <h2 className="font-semibold text-gray-900">Pixels de Rastreamento (Opcional)</h2>
                </div>
              </CardHeader>
              <CardBody className="space-y-4">
                <Input
                  label="Pixel do Meta (Facebook/Instagram)"
                  value={form.pixel_meta_id}
                  onChange={(e) => atualizar('pixel_meta_id', e.target.value)}
                  placeholder="Ex: 1234567890"
                />
                <Input
                  label="Token da API de Conversões (Meta)"
                  value={form.pixel_meta_token}
                  onChange={(e) => atualizar('pixel_meta_token', e.target.value)}
                  placeholder="Ex: EAAG..."
                />
                <PixelHelper idValue={form.pixel_meta_id} type="meta" />

                <div className="pt-4 border-t border-gray-100">
                  <Input
                    label="Google Ads (Conversion ID)"
                    value={form.pixel_google_id}
                    onChange={(e) => atualizar('pixel_google_id', e.target.value)}
                    placeholder="Ex: AW-12345"
                  />
                  <PixelHelper idValue={form.pixel_google_id} type="google" />
                </div>
              </CardBody>
            </Card>
            
            <Card>
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Link2 className="h-5 w-5 text-brand-500" />
                  <h2 className="font-semibold text-gray-900">Resumo do Link</h2>
                </div>
              </CardHeader>
              <CardBody className="space-y-3">
                <p className="text-sm text-gray-600"><strong>Nome:</strong> {form.nome_link}</p>
                <p className="text-sm text-gray-600 break-all"><strong>URL:</strong> https://{host}/{form.slug}</p>
                <p className="text-sm text-gray-600"><strong>Destino:</strong> {form.numero_whatsapp}</p>
                <div className="flex flex-wrap gap-2 pt-2">
                  <span className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border",
                    form.mensagem_contexto ? "bg-brand-50 text-brand-700 border-brand-200" : "bg-gray-100 text-gray-500 border-transparent"
                  )}>
                    Msg Inteligente: {form.mensagem_contexto ? 'Ativada' : 'Desativada'}
                  </span>
                  <span className={cn(
                    "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border",
                    form.captura_leads ? "bg-amber-50 text-amber-700 border-amber-200" : "bg-gray-100 text-gray-500 border-transparent"
                  )}>
                    Captura: {form.captura_leads ? 'Ativada' : 'Desativada'}
                  </span>
                </div>
              </CardBody>
            </Card>
          </div>

          <div className="lg:col-span-6 space-y-6">
             {/* Preview Card */}
             {previewUrl && (
              <Card className="border-brand-200 bg-brand-50/30">
                <CardHeader className="border-brand-100">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="h-5 w-5 text-brand-500" />
                    <h2 className="font-semibold text-gray-900">Preview do WhatsApp</h2>
                  </div>
                </CardHeader>
                <CardBody>
                  <div className="bg-white rounded-xl border border-brand-200 p-4">
                    <p className="text-xs text-gray-400 mb-1">https://{host}/{form.slug}</p>
                    <div className="inline-block bg-[#DCF8C6] rounded-xl rounded-tl-none px-4 py-2.5 text-sm text-gray-800 max-w-xs whitespace-pre-wrap">
                      {form.mensagem || 'A mensagem aparecerá aqui...'}
                      {form.mensagem_contexto && (
                        <span className="block mt-2 pt-2 border-t border-[#bed9aa] text-[10px] text-gray-600 italic">
                          [Ref: Instagram | Score: 85 | São Paulo - SP]
                        </span>
                      )}
                    </div>
                  </div>
                </CardBody>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Botões de Navegação */}
      <div className="flex gap-3 justify-end pt-8 border-t border-gray-100 mt-8">
        {currentStep > 1 && (
          <Button type="button" variant="secondary" onClick={prevStep}>
            Voltar
          </Button>
        )}
        {currentStep === 1 && (
          <Button type="button" variant="ghost" onClick={() => router.back()}>
            Cancelar
          </Button>
        )}
        
        {currentStep < totalSteps ? (
          <Button type="button" onClick={nextStep} className="gap-2">
            Próximo <ArrowRight className="h-4 w-4" />
          </Button>
        ) : (
          <Button type="button" onClick={handleConfirmSubmit} loading={loading} className="bg-brand-600 hover:bg-brand-700">
            {loading ? 'Criando...' : 'Finalizar e Criar Link'}
          </Button>
        )}
      </div>

    </div>
  )
}
