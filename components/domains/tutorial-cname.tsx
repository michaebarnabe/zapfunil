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
      id: 'cloudflare',
      title: 'Crie uma conta na Cloudflare',
      description: 'Crie uma conta gratuita na Cloudflare e adicione o seu site lá.',
      action: 'Acessar Cloudflare',
      link: 'https://dash.cloudflare.com/sign-up'
    },
    {
      id: 'nameservers',
      title: 'Aponte os Nameservers',
      description: 'No painel onde você comprou o domínio (Registro.br, GoDaddy, etc), altere os servidores DNS para os fornecidos pela Cloudflare.',
    },
    {
      id: 'worker',
      title: 'Crie o Proxy (Worker)',
      description: 'Na Cloudflare, vá em "Workers & Pages" > "Create Application" > "Create Worker". Apague o código padrão e cole o código abaixo. Clique em "Deploy".',
      code: `const BASE = "https://www.intellead.com.br"; // URL canônica (com www)
// Caminhos de sistema: sempre fazer proxy de HTML, nunca redirecionar
const SYSTEM = ["c","r","api","_next","dashboard","login","cadastro","relatorio","gestao","perfil","static"];

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const host = url.hostname;
    const firstSeg = url.pathname.split("/").filter(Boolean)[0] || "";

    // Raiz → site principal
    if (!firstSeg) {
      return Response.redirect(BASE, 301);
    }

    // Caminhos de sistema → proxy direto (HTML, assets, APIs)
    if (SYSTEM.includes(firstSeg)) {
      return proxy(request, BASE + url.pathname + url.search, host);
    }

    // É um slug de link → busca dados via API e redireciona
    const params = new URLSearchParams(url.search);
    params.set("host", host);
    const linkRes = await fetch(BASE + "/api/public/links/" + firstSeg + "?" + params);

    if (!linkRes.ok) {
      return Response.redirect(BASE + "/?link=nao-encontrado", 302);
    }

    const link = await linkRes.json();

    // Registra clique em background (analytics, sem bloquear o redirect)
    ctx.waitUntil(
      fetch(BASE + "/api/redirect?slug=" + firstSeg + "&host=" + encodeURIComponent(host) + "&" + new URLSearchParams(url.search))
        .catch(() => {})
    );

    // Com captura de leads → serve a página de captura pelo domínio personalizado
    if (link.captura_leads) {
      const capParams = new URLSearchParams(url.search);
      capParams.set("host", host);
      return proxy(request, BASE + "/c/" + firstSeg + "?" + capParams, host);
    }

    // Sem captura → redireciona direto para o WhatsApp
    const waUrl = "https://wa.me/" + link.numero_whatsapp + "?text=" + encodeURIComponent(link.mensagem || "");
    return Response.redirect(waUrl, 302);
  }
};

async function proxy(request, targetUrl, host) {
  const headers = new Headers();
  headers.set("X-Intellead-Host", host);
  for (const h of ["accept","accept-language","user-agent","cookie","content-type","referer"]) {
    const v = request.headers.get(h);
    if (v) headers.set(h, v);
  }
  const res = await fetch(targetUrl, {
    method: request.method,
    headers,
    body: request.method !== "GET" && request.method !== "HEAD" ? request.body : null,
  });
  return new Response(res.body, { status: res.status, headers: res.headers });
}`
    },
    {
      id: 'rota',
      title: 'Adicione a Rota do Worker',
      description: 'Ainda na Cloudflare, vá no painel do seu domínio > "Workers Routes" > "Add route". Rota: \`link.seudominio.com/*\`. Selecione o Worker recém-criado.',
    },
    {
      id: 'txt',
      title: 'Adicione o registro TXT de verificação',
      description: 'No menu "DNS" da Cloudflare, crie este registro para validarmos a titularidade:',
      record: token ? `@ → ${token}` : '@ → intellead-verification=xxx',
      value: token || 'intellead-verification=SEU_TOKEN'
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
                Utilizamos a rede mundial da Cloudflare para garantir que seu domínio nunca caia e carregue na velocidade da luz.
              </p>
              <div className="mt-3 p-3 bg-white/60 rounded border border-blue-200">
                <p className="text-sm text-blue-900 font-medium">✨ Suporte Incluído</p>
                <p className="text-xs text-blue-800 mt-1">
                  Com a conta PRO você tem direito ao nosso suporte para fazer essa configuração por você. Ao contratar um domínio extra, você também ganha um novo suporte para configurá-lo!
                </p>
              </div>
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

                  {step.id === 'worker' && step.code && (
                    <div className="space-y-4 pt-1">
                      <div className="bg-gray-900 rounded-2xl p-5 font-mono text-sm shadow-2xl shadow-black/10">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-[10px] uppercase font-black tracking-widest text-gray-500">Código do Worker</span>
                          <button
                            onClick={() => copyToClipboard(step.code!, 105)}
                            className="text-gray-500 hover:text-white transition-colors p-1"
                          >
                            {copiedStep === 105 ? <CheckCircle2 className="h-4 w-4 text-green-400" /> : <Copy className="h-4 w-4" />}
                          </button>
                        </div>
                        <pre className="text-gray-300 text-xs overflow-x-auto whitespace-pre-wrap">
                          {step.code}
                        </pre>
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
