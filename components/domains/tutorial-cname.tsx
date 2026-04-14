'use client'

import { useState } from 'react'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Globe, 
  Copy, 
  CheckCircle2, 
  AlertCircle, 
  ExternalLink,
  Loader2,
  ChevronDown,
  ChevronUp,
  HelpCircle
} from 'lucide-react'

interface TutorialCNAMEProps {
  dominio?: string
  token?: string
  onContratarSuporte?: () => void
}

export function TutorialCNAME({ 
  dominio, 
  token,
  onContratarSuporte 
}: TutorialCNAMEProps) {
  const [copiedStep, setCopiedStep] = useState<number | null>(null)
  const [expandedSection, setExpandedSection] = useState<string | null>('dns')

  const copyToClipboard = async (text: string, step: number) => {
    await navigator.clipboard.writeText(text)
    setCopiedStep(step)
    setTimeout(() => setCopiedStep(null), 2000)
  }

  const steps = [
    {
      id: 'dns',
      title: 'Acesse o painel do seu domínio',
      description: 'Entre na sua conta de registro de domínio (GoDaddy, Registro.br, HostGator, etc.)',
      action: 'Acessar painel do domínio',
      link: 'https://www.youtube.com/results?search_query=como+acessar+dns+do+dominio'
    },
    {
      id: 'cname',
      title: 'Crie um registro CNAME',
      description: 'Adicione um registro CNAME apontando para o servidor da INTEL LEAD',
      record: dominio ? `${dominio.split('.')[0]} → intellead.com.br` : 'link → intellead.com.br',
      value: 'intellead.com.br'
    },
    {
      id: 'txt',
      title: 'Adicione o registro TXT de verificação',
      description: 'Este registro serve para comprovarmos que você é o dono do domínio',
      record: token ? `@ → ${token}` : '@ → intellead-verification=xxx',
      value: token || 'intellead-verification=SEU_TOKEN'
    },
    {
      id: 'propagacao',
      title: 'Aguarde a propagação',
      description: 'As alterações DNS podem levar de 5 minutos a 24 horas para propagar',
    }
  ]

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
          Siga os passos abaixo para configurar seu domínio personalizado
        </p>
      </CardHeader>
      <CardBody className="space-y-4 p-6">
        {/* Status info */}
        <div className="rounded-lg bg-blue-50 border border-blue-100 p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-blue-900">Como funciona?</p>
              <p className="text-sm text-blue-700 mt-1">
                Após configurar o CNAME, seus links ficarão assim: <br />
                <code className="bg-blue-100 px-1.5 py-0.5 rounded text-blue-800 font-medium">
                  {dominio || 'link.seudominio.com/xyz'}
                </code>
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
                  
                  {step.action && (
                    <a
                      href={step.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-50 text-brand-700 text-xs font-black hover:bg-brand-100 transition-all active:scale-95"
                    >
                      {step.action}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}

                  {step.id === 'cname' && dominio && (
                    <div className="space-y-4 pt-1">
                      <div className="bg-gray-900 rounded-2xl p-5 font-mono text-sm shadow-2xl shadow-black/10">
                        <div className="space-y-4">
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[10px] uppercase font-black tracking-widest text-gray-500">Tipo de Registro</span>
                            </div>
                            <p className="text-brand-400 font-bold">CNAME</p>
                          </div>
                          <div className="h-px bg-white/5" />
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[10px] uppercase font-black tracking-widest text-gray-500">Host / Nome</span>
                              <button
                                onClick={() => copyToClipboard(dominio.split('.')[0], 101)}
                                className="text-gray-500 hover:text-white transition-colors p-1"
                              >
                                {copiedStep === 101 ? <CheckCircle2 className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                              </button>
                            </div>
                            <p className="text-white font-bold">{dominio.split('.')[0]}</p>
                          </div>
                          <div className="h-px bg-white/5" />
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <span className="text-[10px] uppercase font-black tracking-widest text-gray-500">Aponta para / Valor</span>
                              <button
                                onClick={() => copyToClipboard('intellead.com.br', 102)}
                                className="text-gray-500 hover:text-white transition-colors p-1"
                              >
                                {copiedStep === 102 ? <CheckCircle2 className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                              </button>
                            </div>
                            <p className="text-white font-bold text-lg">intellead.com.br</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {step.id === 'txt' && (
                    <div className="bg-brand-900 rounded-2xl p-5 font-mono text-sm shadow-2xl shadow-brand-900/10">
                      <div className="space-y-4">
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] uppercase font-black tracking-widest text-brand-400">Tipo</span>
                          </div>
                          <p className="text-white font-bold">TXT</p>
                        </div>
                        <div className="h-px bg-white/5" />
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] uppercase font-black tracking-widest text-brand-400">Host / Nome</span>
                          </div>
                          <p className="text-white font-bold">@ ou deixar vazio</p>
                        </div>
                        <div className="h-px bg-white/5" />
                        <div>
                          <div className="flex items-center justify-between mb-1.5">
                            <span className="text-[10px] uppercase font-black tracking-widest text-brand-400">Valor / Token</span>
                            <button
                              onClick={() => token && copyToClipboard(token, 103)}
                              className="text-brand-300 hover:text-white transition-colors p-1"
                            >
                              {copiedStep === 103 ? <CheckCircle2 className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                            </button>
                          </div>
                          <p className="text-white font-bold break-all text-xs">
                            {token || 'Aguarde...'}
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {step.id === 'propagacao' && (
                    <div className="flex items-center gap-3 p-4 bg-yellow-50 rounded-2xl border border-yellow-100">
                      <div className="flex-shrink-0 h-10 w-10 bg-yellow-400/20 rounded-xl flex items-center justify-center">
                        <Loader2 className="h-5 w-5 text-yellow-600 animate-spin" />
                      </div>
                      <p className="text-xs text-yellow-800 font-bold leading-relaxed">
                        Em média leva de 5 a 30 minutos, mas em alguns provedores pode levar até 24 horas. Seja paciente!
                      </p>
                    </div>
                  )}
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
