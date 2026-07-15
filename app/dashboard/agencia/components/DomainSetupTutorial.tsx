'use client'

import { useState } from 'react'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Server, CheckCircle2, AlertTriangle, ChevronDown } from 'lucide-react'

interface DomainSetupTutorialProps {
  slugDominio: string
}

export function DomainSetupTutorial({ slugDominio }: DomainSetupTutorialProps) {
  const [isOpen, setIsOpen] = useState(true)
  const [tab, setTab] = useState<'registros' | 'nameservers'>('registros')

  if (!slugDominio) return null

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
            <button onClick={() => setIsOpen(false)} className="text-blue-400 hover:text-blue-600 text-xs underline mt-1">
              Fechar
            </button>
          </div>
          <p className="text-sm text-blue-700 mt-1 pr-6">
            Para que seus clientes acessem os links pelo domínio <strong>{slugDominio}</strong>, você precisa apontar o DNS no provedor onde comprou o domínio.
          </p>
        </CardHeader>

        <CardBody className="pt-4 space-y-5">

          {/* Tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => setTab('registros')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === 'registros' ? 'bg-blue-600 text-white shadow' : 'bg-white border border-blue-200 text-blue-700 hover:bg-blue-50'}`}
            >
              Opção 1 — Registros A e CNAME
            </button>
            <button
              onClick={() => setTab('nameservers')}
              className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${tab === 'nameservers' ? 'bg-blue-600 text-white shadow' : 'bg-white border border-blue-200 text-blue-700 hover:bg-blue-50'}`}
            >
              Opção 2 — Trocar Nameservers (NS)
            </button>
          </div>

          {/* Opção 1 - Registros A + CNAME */}
          {tab === 'registros' && (
            <div className="space-y-4">
              <p className="text-sm text-blue-800">
                Acesse o painel DNS do seu provedor (Registro.br, Hostinger, Cloudflare, etc.) e adicione os dois registros abaixo:
              </p>

              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm max-w-2xl space-y-3">
                <div className="absolute top-0 right-0 bg-blue-100 text-blue-700 text-[10px] font-bold px-3 py-1 rounded-bl-lg">OBRIGATÓRIO</div>

                {/* Registro A */}
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                  <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                    <span>Tipo</span><span>Nome/Host</span><span>Valor (Destino)</span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-mono text-gray-800">
                    <span className="font-bold text-blue-700">A</span>
                    <span>@ (ou em branco)</span>
                    <span className="select-all font-bold">76.76.21.21</span>
                  </div>
                </div>

                {/* Registro CNAME */}
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                  <div className="flex justify-between items-center text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">
                    <span>Tipo</span><span>Nome/Host</span><span>Valor (Destino)</span>
                  </div>
                  <div className="flex justify-between items-center text-sm font-mono text-gray-800">
                    <span className="font-bold text-blue-700">CNAME</span>
                    <span>*</span>
                    <span className="select-all font-bold">cname.vercel-dns.com</span>
                  </div>
                </div>
              </div>

              {/* Aviso importante */}
              <div className="flex items-start gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
                <AlertTriangle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-amber-900">⚠️ Atenção antes de confirmar com seu cliente</p>
                  <p className="text-sm text-amber-800 mt-1">
                    Ao criar o registro <strong>Tipo A</strong> com o IP acima, qualquer serviço vinculado a esse domínio
                    (site anterior, e-mail, sistema externo) <strong>será desconectado ou ficará fora do ar</strong>.
                    Isso é esperado no processo de migração. Certifique-se de que o cliente está ciente desse impacto antes de realizar o apontamento.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-blue-100/50 p-3 rounded-lg text-sm text-blue-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-500" />
                <p>Após salvar, a propagação do DNS pode levar de 5 minutos a 24 horas.</p>
              </div>
            </div>
          )}

          {/* Opção 2 - Nameservers */}
          {tab === 'nameservers' && (
            <div className="space-y-4">
              <p className="text-sm text-blue-800">
                Se o cliente vai usar o domínio <strong>exclusivamente</strong> aqui, pode trocar os Nameservers (NS) diretamente no registrador do domínio (Registro.br, GoDaddy, etc.):
              </p>

              <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm max-w-2xl space-y-3">
                {/* NS 1 */}
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Nameserver 1</div>
                  <p className="font-mono font-bold text-blue-700 select-all">ns1.vercel-dns.com</p>
                </div>

                {/* NS 2 */}
                <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-2">Nameserver 2</div>
                  <p className="font-mono font-bold text-blue-700 select-all">ns2.vercel-dns.com</p>
                </div>
              </div>

              {/* Aviso crítico */}
              <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl p-4">
                <AlertTriangle className="h-5 w-5 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold text-red-900">⚠️ Cuidado — Impacto total no domínio</p>
                  <p className="text-sm text-red-800 mt-1">
                    Trocar os Nameservers faz com que <strong>todos</strong> os registros DNS anteriores (site, e-mail, sistemas) 
                    <strong> parem de funcionar imediatamente</strong>, pois o controle do domínio passa inteiramente para cá.
                    Use esta opção somente se o cliente confirmar que não há outros serviços usando esse domínio, ou se tiver
                    como recriar todos os registros aqui depois.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-blue-100/50 p-3 rounded-lg text-sm text-blue-800">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-500" />
                <p>A propagação dos Nameservers pode levar de 30 minutos a 24 horas.</p>
              </div>
            </div>
          )}

        </CardBody>
      </Card>
    </div>
  )
}
