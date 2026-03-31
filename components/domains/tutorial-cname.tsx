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
  ChevronDown,
  ChevronUp,
  HelpCircle
} from 'lucide-react'

interface TutorialCNAMEProps {
  dominio?: string
  onContratarSuporte?: () => void
}

export function TutorialCNAME({ dominio, onContratarSuporte }: TutorialCNAMEProps) {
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
      description: 'Adicione um registro CNAME apontando para o domínio do ZapFunil',
      record: dominio ? `${dominio.split('.')[0]} → zapfunil.com` : 'link → zapfunil.com',
      value: 'zapfunil.com'
    },
    {
      id: 'txt',
      title: 'Adicione o registro TXT de verificação',
      description: 'Este registro serve para comprovarmos que você é o dono do domínio',
      record: dominio ? `@ → ${dominio}` : '@ → zapfunil-verification=xxx',
      value: dominio || 'zapfunil-verification=SEU_TOKEN'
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
        <div className="space-y-2">
          {steps.map((step, index) => (
            <div 
              key={step.id}
              className="border border-gray-200 rounded-lg overflow-hidden"
            >
              <button
                onClick={() => toggleSection(step.id)}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Badge 
                    variant={expandedSection === step.id ? 'success' : 'default'}
                    className={expandedSection === step.id ? 'bg-brand-600' : ''}
                  >
                    {index + 1}
                  </Badge>
                  <span className="font-medium text-gray-900">{step.title}</span>
                </div>
                {expandedSection === step.id ? (
                  <ChevronUp className="h-5 w-5 text-gray-400" />
                ) : (
                  <ChevronDown className="h-5 w-5 text-gray-400" />
                )}
              </button>

              {expandedSection === step.id && (
                <div className="px-4 pb-4 pt-0 space-y-3">
                  <p className="text-sm text-gray-600">{step.description}</p>
                  
                  {step.action && (
                    <a
                      href={step.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-sm text-brand-600 hover:text-brand-700 font-medium"
                    >
                      {step.action}
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}

                  {step.record && (
                    <div className="bg-gray-900 rounded-lg p-3 font-mono text-sm">
                      <div className="flex items-center justify-between">
                        <span className="text-gray-400">Registro:</span>
                        <button
                          onClick={() => copyToClipboard(step.record!, index)}
                          className="text-gray-400 hover:text-white transition-colors"
                          title="Copiar"
                        >
                          {copiedStep === index ? (
                            <CheckCircle2 className="h-4 w-4 text-green-400" />
                          ) : (
                            <Copy className="h-4 w-4" />
                          )}
                        </button>
                      </div>
                      <p className="text-green-400 mt-1">{step.record}</p>
                    </div>
                  )}

                  {step.value && step.id === 'txt' && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                      <p className="text-xs text-amber-800 font-medium">
                        ⚠️ Este token será gerado automaticamente após adicionar o domínio
                      </p>
                    </div>
                  )}

                  {step.id === 'propagacao' && (
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                      <div className="h-2 w-2 rounded-full bg-yellow-400 animate-pulse" />
                      <span>Em média: 5-30 minutos (pode variar)</span>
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
