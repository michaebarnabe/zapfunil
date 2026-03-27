'use client'

import { useState } from 'react'
import { Globe, Plus, CheckCircle, Clock, Trash2, RefreshCw } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import AdicionarDominioModal from './AdicionarDominioModal'
import VerificarDominioModal from './VerificarDominioModal'

interface Dominio {
  id: string
  domain: string
  verified: boolean
  verification_token: string
  created_at: string
}

interface DominiosCardProps {
  dominios: Dominio[]
  onAtualizar: () => void
}

export default function DominiosCard({ dominios, onAtualizar }: DominiosCardProps) {
  const [modalAdicionar, setModalAdicionar] = useState(false)
  const [dominioParaVerificar, setDominioParaVerificar] = useState<Dominio | null>(null)
  const [removendo, setRemovendo] = useState<string | null>(null)

  async function removerDominio(id: string) {
    if (!confirm('Tem certeza que deseja remover este domínio? Os links associados voltarão ao domínio padrão.')) return
    setRemovendo(id)
    try {
      const res = await fetch(`/api/domains/${id}`, { method: 'DELETE' })
      if (res.ok) {
        onAtualizar()
      } else {
        const data = await res.json()
        alert(data.mensagem || 'Erro ao remover domínio')
      }
    } catch {
      alert('Erro de conexão')
    } finally {
      setRemovendo(null)
    }
  }

  return (
    <>
      <Card className="border border-white/10 bg-white/5 backdrop-blur">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20 text-emerald-400">
                <Globe className="h-5 w-5" />
              </div>
              <div>
                <CardTitle className="text-white">Domínios Personalizados</CardTitle>
                <CardDescription className="text-white/50">
                  Use seu próprio domínio para os links PRO
                </CardDescription>
              </div>
            </div>
            <Button
              size="sm"
              onClick={() => setModalAdicionar(true)}
              className="gap-2 bg-emerald-600 hover:bg-emerald-700 text-white"
            >
              <Plus className="h-4 w-4" />
              Adicionar
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {dominios.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <Globe className="mb-3 h-10 w-10 text-white/20" />
              <p className="text-sm text-white/40">Nenhum domínio cadastrado ainda.</p>
              <p className="mt-1 text-xs text-white/30">
                Adicione seu domínio e configure o DNS para começar.
              </p>
            </div>
          ) : (
            <ul className="space-y-3">
              {dominios.map((dominio) => (
                <li
                  key={dominio.id}
                  className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3"
                >
                  <div className="flex items-center gap-3">
                    {dominio.verified ? (
                      <CheckCircle className="h-5 w-5 text-emerald-400" />
                    ) : (
                      <Clock className="h-5 w-5 text-amber-400" />
                    )}
                    <div>
                      <p className="font-medium text-white">{dominio.domain}</p>
                      <p className="text-xs text-white/40">
                        Adicionado em {new Date(dominio.created_at).toLocaleDateString('pt-BR')}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {dominio.verified ? (
                      <Badge className="bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                        Verificado
                      </Badge>
                    ) : (
                      <>
                        <Badge className="bg-amber-500/20 text-amber-400 border-amber-500/30">
                          Pendente
                        </Badge>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setDominioParaVerificar(dominio)}
                          className="gap-1 text-xs text-white/60 hover:text-white"
                        >
                          <RefreshCw className="h-3.5 w-3.5" />
                          Verificar
                        </Button>
                      </>
                    )}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => removerDominio(dominio.id)}
                      disabled={removendo === dominio.id}
                      className="text-red-400/70 hover:text-red-400 hover:bg-red-400/10"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <AdicionarDominioModal
        aberto={modalAdicionar}
        onFechar={() => setModalAdicionar(false)}
        onSucesso={() => {
          setModalAdicionar(false)
          onAtualizar()
        }}
      />

      {dominioParaVerificar && (
        <VerificarDominioModal
          dominio={dominioParaVerificar}
          onFechar={() => setDominioParaVerificar(null)}
          onVerificado={() => {
            setDominioParaVerificar(null)
            onAtualizar()
          }}
        />
      )}
    </>
  )
}
