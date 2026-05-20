'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardBody, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { TutorialCNAME } from '@/components/domains/tutorial-cname'
import { 
  Globe, 
  Plus, 
  Trash2, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Loader2,
  ExternalLink,
  Mail,
  Sparkles
} from 'lucide-react'

interface Domain {
  id: string
  domain: string
  verified: boolean
  verification_token: string
  ownership_verification?: string
  cf_custom_hostname_id?: string
  created_at: string
}

export default function DominiosPage() {
  const router = useRouter()
  const [domains, setDomains] = useState<Domain[]>([])
  const [loading, setLoading] = useState(true)
  const [isPro, setIsPro] = useState(false)
  const [diasRestantes, setDiasRestantes] = useState<number | null>(null)
  const [novoDominio, setNovoDominio] = useState('')
  const [erroNovo, setErroNovo] = useState('')
  const [loadingAdicionar, setLoadingAdicionar] = useState(false)
  const [loadingVerificar, setLoadingVerificar] = useState<Record<string, boolean>>({})
  const [loadingExcluir, setLoadingExcluir] = useState<Record<string, boolean>>({})
  const [showTutorial, setShowTutorial] = useState(false)
  const [dominioTutorial, setDominioTutorial] = useState('')
  const [tokenTutorial, setTokenTutorial] = useState('')
  const [showBuyExtra, setShowBuyExtra] = useState(false)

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
        setDomains(domainsData.domains)
      }
      
      if (usuarioData.usuario) {
        setIsPro(usuarioData.usuario.isPro)
        setDiasRestantes(usuarioData.usuario.diasRestantesTrial)
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error)
    } finally {
      setLoading(false)
    }
  }

  async function adicionarDominio(e: React.FormEvent) {
    e.preventDefault()
    setErroNovo('')
    setLoadingAdicionar(true)

    try {
      const res = await fetch('/api/domains', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: novoDominio })
      })

      const data = await res.json()

      if (!res.ok) {
        setErroNovo(data.mensagem || 'Erro ao adicionar domínio')
        if (res.status === 403 && data.mensagem?.includes('Adquira um pacote extra')) {
          setShowBuyExtra(true)
        }
        return
      }

      setNovoDominio('')
      setShowBuyExtra(false)
      setDominioTutorial(data.domain)
      setTokenTutorial(data.ownership_verification || data.verification_token)
      setShowTutorial(true)
      carregarDados()
    } catch (error) {
      setErroNovo('Erro de conexão')
    } finally {
      setLoadingAdicionar(false)
    }
  }

  async function verificarDominio(id: string) {
    setLoadingVerificar(prev => ({ ...prev, [id]: true }))

    try {
      const res = await fetch(`/api/domains/${id}/verify`, {
        method: 'POST'
      })

      const data = await res.json()
      
      if (res.ok) {
        carregarDados()
      } else if (data.token) {
        const d = domains.find(d => d.id === id)
        setDominioTutorial(d?.domain || '')
        setTokenTutorial(data.token)
        setShowTutorial(true)
      } else {
        alert(data.mensagem)
      }
    } catch (error) {
      alert('Erro ao verificar domínio')
    } finally {
      setLoadingVerificar(prev => ({ ...prev, [id]: false }))
    }
  }

  async function excluirDominio(id: string, domain: string) {
    if (!confirm(`Tem certeza que deseja excluir o domínio "${domain}"?`)) {
      return
    }

    setLoadingExcluir(prev => ({ ...prev, [id]: true }))

    try {
      const res = await fetch(`/api/domains/${id}`, {
        method: 'DELETE'
      })

      if (res.ok) {
        carregarDados()
      } else {
        const data = await res.json()
        alert(data.mensagem || 'Erro ao excluir domínio')
      }
    } catch (error) {
      alert('Erro ao excluir domínio')
    } finally {
      setLoadingExcluir(prev => ({ ...prev, [id]: false }))
    }
  }

  function contratarSuporte() {
    window.open('https://wa.me/5548999999999?text=Preciso+de+ajuda+para+configurar+meu+dominio+personalizado', '_blank')
  }

  async function comprarDominioExtra() {
    try {
      const res = await fetch('/api/checkout/domain', { method: 'POST' })
      const data = await res.json()
      if (data.url) {
        window.location.href = data.url
      } else {
        alert('Erro ao iniciar compra: ' + (data.mensagem || ''))
      }
    } catch (e) {
      alert('Erro de conexão ao iniciar compra')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-brand-500" />
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Domínios Personalizados</h1>
        <p className="text-gray-500 mt-1">
          Configure seu próprio domínio para seus links na INTEL LEAD
        </p>
      </div>

      {/* Trial Expired Warning */}
      {diasRestantes !== null && diasRestantes <= 0 && !isPro && (
        <Card className="border-red-200 bg-red-50/50 backdrop-blur-sm">
          <CardBody className="flex items-center justify-between py-5">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center text-red-600">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <p className="font-bold text-red-900">Acesso TRIAL Expirado</p>
                <p className="text-sm text-red-700">
                  Ative o plano PRO para continuar usando seus domínios personalizados.
                </p>
              </div>
            </div>
            <Button 
              className="bg-red-600 hover:bg-red-700 text-white border-none shadow-lg shadow-red-200"
              onClick={() => router.push('/dashboard/plano')}
            >
              Fazer Upgrade Agora
            </Button>
          </CardBody>
        </Card>
      )}

      {/* Trial Active Warning */}
      {diasRestantes !== null && diasRestantes > 0 && isPro && (
        <Card className="border-brand-200 bg-brand-50/50 backdrop-blur-sm">
          <CardBody className="flex items-center justify-between py-5">
            <div className="flex items-center gap-4">
              <div className="h-10 w-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-600">
                <Sparkles className="h-6 w-6" />
              </div>
              <div>
                <p className="font-bold text-brand-900">Período TRIAL Ativo</p>
                <p className="text-sm text-brand-700">
                  Você tem <strong>{diasRestantes} {diasRestantes === 1 ? 'dia' : 'dias'}</strong> de uso PRO liberado.
                </p>
              </div>
            </div>
            <Button 
              variant="secondary"
              className="border-brand-200 text-brand-700 hover:bg-brand-100"
              onClick={() => router.push('/dashboard/plano')}
            >
              Garantir Plano PRO
            </Button>
          </CardBody>
        </Card>
      )}

      {/* Adicionar domínio */}
      {isPro && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-brand-500" />
              <h2 className="font-semibold text-gray-900">Adicionar novo domínio</h2>
            </div>
          </CardHeader>
          <CardBody>
            <form onSubmit={adicionarDominio} className="flex gap-3">
              <div className="flex-1">
                <Input
                  placeholder="link.seudominio.com"
                  value={novoDominio}
                  onChange={(e) => setNovoDominio(e.target.value.toLowerCase())}
                  error={erroNovo}
                />
              </div>
              <Button type="submit" loading={loadingAdicionar}>
                Adicionar
              </Button>
            </form>
            <p className="text-xs text-gray-500 mt-2">
              Exemplo: links.minhaempresa.com.br
            </p>

            {showBuyExtra && (
              <div className="mt-6 p-4 bg-brand-50 border border-brand-200 rounded-lg flex flex-col sm:flex-row items-center justify-between gap-4">
                <div>
                  <h3 className="font-bold text-brand-900">Você atingiu o limite de domínios!</h3>
                  <p className="text-sm text-brand-700">Compre um domínio adicional por R$ 29,90 (pagamento único) e ganhe um novo ticket de suporte para configuração.</p>
                </div>
                <Button onClick={comprarDominioExtra} className="shrink-0 bg-brand-600 hover:bg-brand-700">
                  Comprar Domínio Extra
                </Button>
              </div>
            )}
          </CardBody>
        </Card>
      )}

      {/* Lista de domínios */}
      {domains.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-brand-500" />
              <h2 className="font-semibold text-gray-900">Seus domínios</h2>
            </div>
          </CardHeader>
          <CardBody className="space-y-3">
            {domains.map((domain) => (
              <div
                key={domain.id}
                className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  {domain.verified ? (
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  ) : (
                    <XCircle className="h-5 w-5 text-gray-400" />
                  )}
                  <div>
                    <p className="font-medium text-gray-900">{domain.domain}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge variant={domain.verified ? 'success' : 'warning'}>
                        {domain.verified ? 'Verificado' : 'Pendente'}
                      </Badge>
                      <span className="text-xs text-gray-400">
                        Adicionado em {new Date(domain.created_at).toLocaleDateString('pt-BR')}
                      </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!domain.verified && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => verificarDominio(domain.id)}
                      loading={loadingVerificar[domain.id]}
                    >
                      <RefreshCw className="h-4 w-4 mr-1" />
                      Verificar
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setDominioTutorial(domain.domain)
                      setTokenTutorial(domain.ownership_verification || domain.verification_token)
                      setShowTutorial(true)
                    }}
                  >
                    <ExternalLink className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => excluirDominio(domain.id, domain.domain)}
                    loading={loadingExcluir[domain.id]}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>
      )}

      {/* Tutorial */}
      {showTutorial && isPro && (
        <TutorialCNAME 
          dominio={dominioTutorial} 
          token={tokenTutorial}
          onContratarSuporte={contratarSuporte}
        />
      )}

{/* Info adicional para trial expirado */}
      {diasRestantes !== null && diasRestantes <= 0 && !isPro && (
        <Card className="border-dashed border-2 border-brand-200">
          <CardBody className="text-center py-12">
            <div className="h-16 w-16 bg-brand-50 rounded-full flex items-center justify-center text-brand-500 mx-auto mb-4">
              <Globe className="h-8 w-8" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              Domínios Bloqueados
            </h3>
            <p className="text-gray-500 mb-6 max-w-sm mx-auto">
              Seu período de teste expirou e seus domínios personalizados não estão mais redirecionando. 
              Ative o plano PRO para normalizar o serviço imediatamente.
            </p>
            <Button onClick={() => router.push('/dashboard/plano')} size="lg" className="px-8">
              Ativar Plano PRO Agora
            </Button>
          </CardBody>
        </Card>
      )}

      {/* Support contact */}
      {isPro && (
        <div className="text-center">
          <p className="text-sm text-gray-500">
            Precisa de ajuda?{' '}
            <button 
              onClick={contratarSuporte}
              className="text-brand-600 hover:text-brand-700 font-medium"
            >
              Fale com nosso suporte
            </button>
          </p>
        </div>
      )}
    </div>
  )
}
