'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input, TextArea } from '@/components/ui/input'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { schemaCriarLink } from '@/lib/validations'
import { normalizarSlug, gerarUrlWhatsApp, cn, identificarOrigem, gerarUrlIntelLead } from '@/lib/utils'
import { Link2, MessageSquare, Phone, Sparkles, ExternalLink, TrendingUp } from 'lucide-react'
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
    pixel_google_id: '',
    mensagem_contexto: false,
    captura_leads: false,
    custom_logo_url: '',
    custom_title: '',
    custom_description: '',
    custom_button_text: '',
    custom_theme_color: '',
    dominio_id: '',
  })
  const [isPro, setIsPro] = useState(false)
  const [domains, setDomains] = useState<{ id: string, domain: string }[]>([])
  const [erros, setErros] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [erroGeral, setErroGeral] = useState('')

  useEffect(() => {
    carregarDados()
  }, [])

  async function carregarDados() {
    try {
      const [usuarioRes, domainsRes] = await Promise.all([
        fetch('/api/auth/me'),
        fetch('/api/domains')
      ])
      
      const usuarioData = await usuarioRes.json()
      if (usuarioData.usuario) {
        setIsPro(usuarioData.usuario.isPro)
      }

      const domainsData = await domainsRes.json()
      if (domainsData.domains) {
        // filter verified domains
        setDomains(domainsData.domains.filter((d: any) => d.verified))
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
      atualizar('slug', normalizarSlug(form.nome_link))
    }
  }

  const hostNameSelected = domains.find(d => d.id === form.dominio_id)?.domain || (process.env.NEXT_PUBLIC_APP_URL || 'https://intellead.com.br').replace(/^https?:\/\//, '').replace(/\/$/, '')
  const host = hostNameSelected

  const previewUrl = form.numero_whatsapp && form.mensagem
    ? gerarUrlWhatsApp(form.numero_whatsapp, form.mensagem)
    : null

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErroGeral('')

    const resultado = schemaCriarLink.safeParse(form)
    if (!resultado.success) {
      const fieldErrors: Record<string, string> = {}
      resultado.error.errors.forEach((err) => {
        if (err.path[0]) fieldErrors[String(err.path[0])] = err.message
      })
      setErros(fieldErrors)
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

  const mensagensExemplo = [
    'Olá! Vim pelo Instagram e quero mais informações.',
    'Oi, vim pelo anúncio e tenho interesse no produto.',
    'Olá! Gostaria de fazer um orçamento.',
    'Vim pelo site e quero saber mais detalhes.',
  ]

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Criar novo link</h1>
        <p className="text-gray-500 mt-1">Configure seu link de WhatsApp com mensagem automática</p>
      </div>

      <form onSubmit={handleSubmit} id="form-criar-link" className="space-y-6">
        {erroGeral && (
          <div className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-600">
            {erroGeral}
          </div>
        )}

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

            {domains.length > 0 && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Domínio Base
                </label>
                <select
                  className="w-full border-gray-300 rounded-lg shadow-sm focus:border-brand-500 focus:ring-brand-500 text-sm"
                  value={form.dominio_id}
                  onChange={(e) => atualizar('dominio_id', e.target.value)}
                >
                  <option value="">Padrão ({(process.env.NEXT_PUBLIC_APP_URL || 'intellead.com.br').replace(/^https?:\/\//, '').replace(/\/$/, '')})</option>
                  {domains.map((d) => (
                    <option key={d.id} value={d.id}>{d.domain}</option>
                  ))}
                </select>
                <p className="mt-1 text-xs text-gray-500">
                  O domínio pelo qual este link será acessado.
                </p>
              </div>
            )}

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
                    atualizar('slug', `${prefix}-${form.slug || 'link'}`)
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
                label="Mensagem automática"
                placeholder="Olá! Vim pelo Instagram e quero mais informações."
                value={form.mensagem}
                onChange={(e) => atualizar('mensagem', e.target.value)}
                error={erros.mensagem}
                rows={4}
                hint={`${form.mensagem.length}/500 caracteres`}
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
                          Ex: "... [Ref: Instagram | Score: 85 | São Paulo - SP]"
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
                <p className="text-xs text-gray-400 mb-1">{new URL(gerarUrlIntelLead(form.slug || 'exemplo')).host}/{form.slug || 'exemplo'}</p>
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
            {loading ? 'Criando...' : 'Criar link'}
          </Button>
        </div>
      </form>
    </div>
  )
}
