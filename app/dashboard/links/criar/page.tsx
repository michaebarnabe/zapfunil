'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Input, TextArea } from '@/components/ui/input'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { schemaCriarLink } from '@/lib/validations'
import { normalizarSlug, gerarUrlWhatsApp } from '@/lib/utils'
import { Link2, MessageSquare, Phone, Sparkles, ExternalLink, Globe, AlertCircle } from 'lucide-react'

interface Domain {
  id: string
  domain: string
  verified: boolean
}

export default function CriarLinkPage() {
  const router = useRouter()
  const [form, setForm] = useState({
    nome_link: '',
    slug: '',
    numero_whatsapp: '',
    mensagem: '',
    domain_id: '',
  })
  const [domains, setDomains] = useState<Domain[]>([])
  const [isPro, setIsPro] = useState(false)
  const [erros, setErros] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(false)
  const [erroGeral, setErroGeral] = useState('')

  useEffect(() => {
    carregarDados()
  }, [])

  async function carregarDados() {
    try {
      const [domainsRes, usuarioRes] = await Promise.all([
        fetch('/api/domains'),
        fetch('/api/auth/me')
      ])
      
      const domainsData = await domainsRes.json()
      const usuarioData = await usuarioRes.json()
      
      if (domainsData.domains) {
        setDomains(domainsData.domains.filter((d: Domain) => d.verified))
      }
      
      if (usuarioData.usuario) {
        setIsPro(usuarioData.usuario.isPro)
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    }
  }

  function atualizar(campo: string, valor: string) {
    setForm((prev) => ({ ...prev, [campo]: valor }))
    setErros((prev) => ({ ...prev, [campo]: '' }))
  }

  function gerarSlugAutomatico() {
    if (form.nome_link) {
      atualizar('slug', normalizarSlug(form.nome_link))
    }
  }

  const defaultHost = typeof window !== 'undefined' 
    ? window.location.host 
    : (process.env.NEXT_PUBLIC_APP_URL || 'zapfunil.com').replace(/^https?:\/\//, '').replace(/\/$/, '')
  
  const selectedDomain = domains.find(d => d.id === form.domain_id)
  const host = selectedDomain ? selectedDomain.domain : defaultHost
  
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

            {/* Seletor de domínio personalizado */}
            {isPro && domains.length > 0 && (
              <div className="pt-2">
                <label className="text-sm font-medium text-gray-700 block mb-1.5">
                  Domínio personalizado
                </label>
                <select
                  value={form.domain_id}
                  onChange={(e) => atualizar('domain_id', e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 hover:border-gray-300 focus:outline-none focus:ring-2 focus:ring-brand-500"
                >
                  <option value="">Domínio padrão (zapfunil.com)</option>
                  {domains.map((domain) => (
                    <option key={domain.id} value={domain.id}>
                      {domain.domain}
                    </option>
                  ))}
                </select>
                {form.domain_id && (
                  <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                    <Globe className="h-3 w-3" />
                    Usando domínio personalizado
                  </p>
                )}
              </div>
            )}

            {!isPro && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => router.push('/dashboard/dominios')}
                  className="text-xs text-brand-600 hover:text-brand-700 flex items-center gap-1"
                >
                  <AlertCircle className="h-3 w-3" />
                  Use domínio personalizado (plano PRO)
                </button>
              </div>
            )}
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
                <p className="text-xs text-gray-400 mb-1">📱 O cliente verá no WhatsApp:</p>
                <div className="inline-block bg-[#DCF8C6] rounded-xl rounded-tl-none px-4 py-2.5 text-sm text-gray-800 max-w-xs">
                  {form.mensagem || 'A mensagem aparecerá aqui...'}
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
