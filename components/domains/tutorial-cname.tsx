'use client'

import { useState } from 'react'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { 
  Globe, 
  Copy, 
  CheckCircle2, 
  AlertCircle, 
  Loader2,
  ChevronDown,
  HelpCircle
} from 'lucide-react'

interface TutorialCNAMEProps {
  dominio?: string
  token?: string // Agora é a string de verificação de propriedade da Cloudflare
  onContratarSuporte?: () => void
}

export function TutorialCNAME({ 
  dominio, 
  token,
  onContratarSuporte 
}: TutorialCNAMEProps) {
  const [copiedStep, setCopiedStep] = useState<number | null>(null)
  const [expandedSection, setExpandedSection] = useState<string | null>('dns')
  const fallbackOrigin = process.env.NEXT_PUBLIC_FALLBACK_DOMAIN || 'fallback.intellead.com.br'

  const copyToClipboard = async (text: string, step: number) => {
    await navigator.clipboard.writeText(text)
    setCopiedStep(step)
    setTimeout(() => setCopiedStep(null), 2000)
  }

  // Se o token vier formatado como "nome -> valor" do backend, separamos para exibir bonitinho
  let txtName = '@'
  let txtValue = 'Aguarde...'
  if (token && token.includes('->')) {
    const parts = token.split('->')
    txtName = parts[0].trim()
    txtValue = parts[1].trim()
  } else if (token) {
    txtValue = token
  }

  const isApex = dominio ? dominio.split('.').length <= 2 || (dominio.split('.').length === 3 && dominio.endsWith('.br')) : false;

  const steps = [
    {
      id: 'aviso',
      title: '⚠️ Leia antes de configurar',
      description: 'Ao apontar o domínio para cá, outros serviços vinculados a ele poderão ser afetados.',
      isDns: false,
      dnsType: '',
      dnsName: '',
      dnsValue: ''
    },
    {
      id: 'dns',
      title: 'Opção 1 — Registros A e CNAME',
      description: isApex 
        ? 'Acesse o painel DNS do provedor e crie um registro do tipo A apontando para o nosso servidor. Em seguida, crie também um registro CNAME wildcard.' 
        : 'Crie um registro do tipo CNAME no seu provedor de DNS apontando para o nosso servidor.',
      isDns: true,
      dnsType: isApex ? 'A' : 'CNAME',
      dnsName: isApex ? '@' : (dominio?.split('.')[0] || 'www'),
      dnsValue: isApex ? '76.76.21.21' : 'cname.vercel-dns.com'
    },
    {
      id: 'ns',
      title: 'Opção 2 — Trocar Nameservers (NS)',
      description: 'Se o domínio será usado exclusivamente aqui, você pode trocar os Nameservers diretamente no registrador do domínio (Registro.br, GoDaddy, etc.).',
      isDns: false,
      dnsType: '',
      dnsName: '',
      dnsValue: ''
    }
  ]

  // Só mostra o passo TXT se a Vercel realmente exigiu e nós salvamos o token no banco
  if (token && token.includes('->')) {
    steps.push({
      id: 'txt',
      title: 'Verifique a propriedade (Obrigatório)',
      description: 'A provedora da infraestrutura exige a criação deste registro TXT no seu DNS para confirmar que você é o dono real do domínio.',
      isDns: true,
      dnsType: 'TXT',
      dnsName: txtName,
      dnsValue: txtValue
    })
  }

  steps.push({
    id: 'propagacao',
    title: 'Aguarde a Propagação e Verifique',
    description: 'Após salvar no seu provedor, volte aqui e clique no botão "Verificar".',
    isDns: false,
    dnsType: '',
    dnsName: '',
    dnsValue: ''
  })

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section)
  }

  return (
    <Card className="border-brand-200">
      <CardHeader className="bg-brand-50/50 border-b border-brand-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-brand-600" />
            <h3 className="font-semibold text-gray-900">Configurar domínio personalizado</h3>
          </div>
          {onContratarSuporte && (
            <Button
              variant="secondary"
              size="sm"
              className="text-orange-600 border-orange-200 hover:bg-orange-50 hover:border-orange-300"
              onClick={onContratarSuporte}
            >
              <HelpCircle className="h-4 w-4 mr-1" />
              Preciso de ajuda
            </Button>
          )}
        </div>
        <p className="text-sm text-gray-500 mt-1">
          Siga os passos abaixo para configurar seu domínio personalizado de forma automática.
        </p>
      </CardHeader>
      <CardBody className="space-y-4 p-6">
        {/* Status info */}
        <div className="rounded-lg bg-blue-50 border border-blue-100 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-900">Configuração Simplificada</p>
              <p className="text-sm text-blue-700 mt-1">
                Nós gerenciamos o SSL e a alta disponibilidade global para você. Basta apontar o domínio no seu painel DNS atual.
              </p>
            </div>
          </div>
        </div>

        {/* Passo a passo */}
        <div className="space-y-3">
          {steps.map((step, index) => (
            <div 
              key={step.id}
              className={`border rounded-2xl overflow-hidden transition-all duration-300 ${
                expandedSection === step.id 
                  ? 'border-brand-300 ring-4 ring-brand-500/10 shadow-sm transition-all duration-300' 
                  : 'border-gray-100 hover:border-brand-200'
              }`}
            >
              <button
                onClick={() => toggleSection(step.id)}
                className="w-full flex items-center justify-between p-5 text-left transition-colors bg-white group"
              >
                <div className="flex items-center gap-4">
                  <div className={`h-8 w-8 rounded-xl flex items-center justify-center font-bold text-sm transition-all duration-300 ${
                    expandedSection === step.id 
                      ? 'bg-brand-600 text-white rotate-12 scale-110 shadow-lg shadow-brand-200' 
                      : 'bg-gray-100 text-gray-500 group-hover:bg-brand-50 group-hover:text-brand-600'
                  }`}>
                    {index + 1}
                  </div>
                  <span className={`font-bold transition-colors ${
                    expandedSection === step.id ? 'text-gray-900' : 'text-gray-600 group-hover:text-brand-700'
                  }`}>
                    {step.title}
                  </span>
                </div>
                <div className={`p-1.5 rounded-lg transition-all duration-300 ${
                  expandedSection === step.id ? 'bg-brand-50 text-brand-600 rotate-180' : 'bg-gray-50 text-gray-400'
                }`}>
                  <ChevronDown className="h-5 w-5" />
                </div>
              </button>

              {expandedSection === step.id && (
                <div className="px-5 pb-6 pt-0 space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
                  <p className="text-sm text-gray-600 leading-relaxed font-medium">{step.description}</p>
                  
                  {step.isDns && (
                    <div className="bg-brand-900 rounded-2xl p-5 font-mono text-sm shadow-2xl shadow-brand-900/10">
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] uppercase font-black tracking-widest text-brand-400">Tipo</span>
                          </div>
                          <p className="text-white font-bold">{step.dnsType}</p>
                        </div>
                        <div className="h-px bg-white/5" />
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] uppercase font-black tracking-widest text-brand-400">Nome / Host</span>
                            <button
                              onClick={() => copyToClipboard(step.dnsName || '', index * 10 + 1)}
                              className="text-brand-300 hover:text-white transition-colors p-1"
                            >
                              {copiedStep === index * 10 + 1 ? <CheckCircle2 className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                            </button>
                          </div>
                          <p className="text-white font-bold">{step.dnsName}</p>
                        </div>
                        <div className="h-px bg-white/5" />
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] uppercase font-black tracking-widest text-brand-400">Valor / Target</span>
                            <button
                              onClick={() => copyToClipboard(step.dnsValue || '', index * 10 + 2)}
                              className="text-brand-300 hover:text-white transition-colors p-1"
                            >
                              {copiedStep === index * 10 + 2 ? <CheckCircle2 className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                            </button>
                          </div>
                          <p className="text-white font-bold break-all text-xs">
                            {step.dnsValue}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {step.id === 'aviso' && (
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
                        <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-semibold text-amber-900">Impacto nos serviços existentes</p>
                          <p className="text-sm text-amber-800 mt-1">
                            Ao criar o registro <strong>Tipo A</strong> ou trocar os <strong>Nameservers</strong>, qualquer serviço vinculado a esse
                            domínio (site anterior, e-mail, outros sistemas) <strong>será desconectado ou ficará fora do ar</strong>.
                            Certifique-se de que o cliente está ciente disso antes de realizar o apontamento.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {step.id === 'ns' && (
                    <div className="space-y-3">
                      <div className="bg-brand-900 rounded-2xl p-5 font-mono text-sm shadow-2xl shadow-brand-900/10 space-y-4">
                        <div>
                          <p className="text-[10px] uppercase font-black tracking-widest text-brand-400 mb-1.5">Nameserver 1</p>
                          <div className="flex items-center justify-between">
                            <p className="text-white font-bold">ns1.vercel-dns.com</p>
                            <button onClick={() => copyToClipboard('ns1.vercel-dns.com', 91)} className="text-brand-300 hover:text-white transition-colors p-1">
                              {copiedStep === 91 ? <CheckCircle2 className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>
                        <div className="h-px bg-white/5" />
                        <div>
                          <p className="text-[10px] uppercase font-black tracking-widest text-brand-400 mb-1.5">Nameserver 2</p>
                          <div className="flex items-center justify-between">
                            <p className="text-white font-bold">ns2.vercel-dns.com</p>
                            <button onClick={() => copyToClipboard('ns2.vercel-dns.com', 92)} className="text-brand-300 hover:text-white transition-colors p-1">
                              {copiedStep === 92 ? <CheckCircle2 className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-start gap-2 p-3 bg-red-50 rounded-xl border border-red-100">
                        <AlertCircle className="h-4 w-4 text-red-500 shrink-0 mt-0.5" />
                        <p className="text-xs text-red-800 font-medium">
                          Trocar os Nameservers transfere o controle total do DNS do domínio para cá.
                          Todos os registros anteriores (e-mail, site, etc.) deixarão de funcionar até serem recriados.
                        </p>
                      </div>
                    </div>
                  )}
                    <div className="flex items-center gap-3 p-4 bg-yellow-50 rounded-2xl border border-yellow-100">
                      <div className="flex-shrink-0 h-10 w-10 bg-yellow-400/20 rounded-xl flex items-center justify-center">
                        <Loader2 className="h-5 w-5 text-yellow-600 animate-spin" />
                      </div>
                      <p className="text-xs text-yellow-800 font-bold leading-relaxed">
                        A propagação de DNS costuma levar de 5 a 30 minutos.
                      </p>
                    </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Help footer */}
        <div className="text-center pt-4 border-t border-gray-100">
          <p className="text-sm text-gray-500">
            Problemas na configuração?{' '}
            <button 
              onClick={onContratarSuporte}
              className="text-brand-600 hover:text-brand-700 font-medium"
            >
              Fale com nosso suporte
            </button>
          </p>
        </div>
      </CardBody>
    </Card>
  )
}

