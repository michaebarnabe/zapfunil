'use client'

import { useState, useEffect } from 'react'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Server, CheckCircle2, AlertTriangle, ExternalLink } from 'lucide-react'

interface DomainSetupTutorialProps {
  slugDominio: string
}

export function DomainSetupTutorial({ slugDominio }: DomainSetupTutorialProps) {
  const [isOpen, setIsOpen] = useState(true)

  if (!slugDominio) return null

  // Se o slug não tem ponto, é apenas um subdiretório ou slug interno, não precisa de DNS
  const isCustomDomain = slugDominio.includes('.')
  if (!isCustomDomain) return null

  if (!isOpen) return null

  return (
    <div className="mb-8">
      <Card className="border-blue-200 shadow-sm bg-blue-50/50">
        <CardHeader className="pb-3 border-b border-blue-100 relative">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2">
              <Server className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-semibold text-blue-900">Configuração de Domínio Necessária</h2>
            </div>
          </div>
          <p className="text-sm text-blue-700 mt-1 pr-6">
            Para que seus clientes possam acessar os links através do seu domínio (<strong>{slugDominio}</strong>), você precisa apontar o DNS no provedor onde comprou o domínio (HostGator, Registro.br, Cloudflare, etc).
          </p>
        </CardHeader>

        <CardBody className="pt-4 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Opção 1 */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-1 rounded-bl-lg">
                RECOMENDADO
              </div>
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                Opção 1: Domínio Dedicado
              </h3>
              <p className="text-xs text-gray-500 mt-1 mb-4">
                Escolha esta opção se você comprou este domínio APENAS para usar na plataforma (ele não tem um site institucional no ar).
              </p>
              
              <div className="space-y-3">
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <div className="flex justify-between items-center text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                    <span>Tipo</span>
                    <span>Nome</span>
                    <span>Valor (Destino)</span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-mono text-gray-800">
                    <span className="font-bold">A</span>
                    <span>@</span>
                    <span className="select-all">76.76.21.21</span>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <div className="flex justify-between items-center text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                    <span>Tipo</span>
                    <span>Nome</span>
                    <span>Valor (Destino)</span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-mono text-gray-800">
                    <span className="font-bold">CNAME</span>
                    <span>*</span>
                    <span className="select-all">cname.vercel-dns.com</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Opção 2 */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                Opção 2: Preservar Site Atual
              </h3>
              <p className="text-xs text-gray-500 mt-1 mb-4">
                Escolha esta opção se você JÁ TEM um site no ar neste domínio e quer que a plataforma assuma apenas os subdomínios dos clientes.
              </p>
              
              <div className="space-y-3">
                <div className="bg-amber-50 p-3 rounded-lg border border-amber-100">
                  <div className="flex justify-between items-center text-sm font-mono text-amber-900">
                    <span className="text-xs font-semibold font-sans">Mantenha o Tipo A atual do seu site</span>
                  </div>
                </div>
                
                <div className="bg-gray-50 p-3 rounded-lg border border-gray-100">
                  <div className="flex justify-between items-center text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                    <span>Tipo</span>
                    <span>Nome</span>
                    <span>Valor (Destino)</span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-mono text-gray-800">
                    <span className="font-bold">CNAME</span>
                    <span>*</span>
                    <span className="select-all">cname.vercel-dns.com</span>
                  </div>
                </div>
                <p className="text-[10px] text-gray-400 leading-tight">
                  <AlertTriangle className="inline-block h-3 w-3 mr-1" />
                  Nesta opção, pode ser necessário verificar a propriedade adicionando um registro TXT fornecido pelo suporte.
                </p>
              </div>
            </div>

          </div>

          <div className="flex items-center gap-2 bg-blue-100/50 p-3 rounded-lg text-sm text-blue-800">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-500" />
            <p>Após salvar os apontamentos, a propagação do DNS pode levar de 5 minutos a 24 horas.</p>
          </div>
        </CardBody>
      </Card>
    </div>
  )
}
