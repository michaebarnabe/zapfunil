'use client'

import { useState } from 'react'
import { CheckCircle, Copy, Loader2, RefreshCw, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'

interface Dominio {
  id: string
  domain: string
  verified: boolean
  verification_token: string
  created_at: string
}

interface VerificarDominioModalProps {
  dominio: Dominio
  onFechar: () => void
  onVerificado: () => void
}

export default function VerificarDominioModal({
  dominio,
  onFechar,
  onVerificado,
}: VerificarDominioModalProps) {
  const [carregando, setCarregando] = useState(false)
  const [mensagem, setMensagem] = useState('')
  const [sucesso, setSucesso] = useState(false)
  const [copiado, setCopiado] = useState(false)

  async function verificar() {
    setCarregando(true)
    setMensagem('')
    try {
      const res = await fetch(`/api/domains/${dominio.id}/verify`, { method: 'POST' })
      const data = await res.json()
      setMensagem(data.mensagem || '')
      if (data.verified) {
        setSucesso(true)
        setTimeout(() => {
          onVerificado()
        }, 1500)
      }
    } catch {
      setMensagem('Erro de conexão. Tente novamente.')
    } finally {
      setCarregando(false)
    }
  }

  async function copiarToken() {
    try {
      await navigator.clipboard.writeText(dominio.verification_token)
      setCopiado(true)
      setTimeout(() => setCopiado(false), 2000)
    } catch {
      // fallback silencioso
    }
  }

  return (
    <Dialog open onOpenChange={onFechar}>
      <DialogContent className="border border-white/10 bg-zinc-900 text-white sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-white">Verificar Domínio</DialogTitle>
          <DialogDescription className="text-white/50">
            Configure o DNS do domínio <strong className="text-white/80">{dominio.domain}</strong> para verificar a propriedade
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          {/* Passo 1 */}
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 h-6 w-6 rounded-full flex items-center justify-center p-0">
                1
              </Badge>
              <p className="text-sm font-medium text-white">Acesse o painel DNS do seu domínio</p>
            </div>
            <p className="text-xs text-white/50">
              Vá ao painel da registradora do domínio (ex: GoDaddy, Registro.br, Cloudflare) e acesse as configurações de DNS.
            </p>
          </div>

          {/* Passo 2 */}
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 h-6 w-6 rounded-full flex items-center justify-center p-0">
                2
              </Badge>
              <p className="text-sm font-medium text-white">Adicione um registro TXT</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-white/5 p-3">
                <p className="text-white/40 mb-1">Tipo</p>
                <p className="font-mono text-white">TXT</p>
              </div>
              <div className="rounded-lg bg-white/5 p-3">
                <p className="text-white/40 mb-1">Nome / Host</p>
                <p className="font-mono text-white">@</p>
              </div>
            </div>
            <div className="relative rounded-lg bg-black/40 p-3">
              <p className="text-white/40 text-xs mb-1">Valor</p>
              <p className="font-mono text-emerald-400 text-xs break-all pr-8">
                {dominio.verification_token}
              </p>
              <Button
                size="sm"
                variant="ghost"
                onClick={copiarToken}
                className="absolute right-2 top-2 h-7 w-7 p-0 text-white/40 hover:text-white"
              >
                {copiado ? (
                  <CheckCircle className="h-3.5 w-3.5 text-emerald-400" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>
            <p className="text-xs text-white/40">
              ⏱ A propagação DNS pode levar de alguns minutos até 24 horas.
            </p>
          </div>

          {/* Passo 3 */}
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-3">
            <div className="flex items-center gap-2">
              <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 h-6 w-6 rounded-full flex items-center justify-center p-0">
                3
              </Badge>
              <p className="text-sm font-medium text-white">Confirme o CNAME (para redirecionamento)</p>
            </div>
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-lg bg-white/5 p-3">
                <p className="text-white/40 mb-1">Tipo</p>
                <p className="font-mono text-white">CNAME</p>
              </div>
              <div className="rounded-lg bg-white/5 p-3">
                <p className="text-white/40 mb-1">Valor</p>
                <p className="font-mono text-white truncate">
                  {process.env.NEXT_PUBLIC_APP_URL?.replace('https://', '') || 'app.zapfunil.com'}
                </p>
              </div>
            </div>
          </div>

          {/* Mensagem de retorno */}
          {mensagem && (
            <div className={`flex items-start gap-2 rounded-xl p-3 text-sm ${sucesso ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
              {sucesso ? (
                <CheckCircle className="h-4 w-4 mt-0.5 shrink-0" />
              ) : (
                <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
              )}
              <p>{mensagem}</p>
            </div>
          )}

          {/* Botões */}
          <div className="flex gap-3 justify-end">
            <Button
              variant="ghost"
              onClick={onFechar}
              disabled={carregando}
              className="text-white/60 hover:text-white"
            >
              Fechar
            </Button>
            <Button
              onClick={verificar}
              disabled={carregando || sucesso}
              className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
            >
              {carregando ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Verificando DNS...
                </>
              ) : sucesso ? (
                <>
                  <CheckCircle className="h-4 w-4" />
                  Verificado!
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4" />
                  Verificar Agora
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
