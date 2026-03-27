'use client'

import { useState } from 'react'
import { Globe, Loader2, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface AdicionarDominioModalProps {
  aberto: boolean
  onFechar: () => void
  onSucesso: () => void
}

export default function AdicionarDominioModal({
  aberto,
  onFechar,
  onSucesso,
}: AdicionarDominioModalProps) {
  const [dominio, setDominio] = useState('')
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setErro('')

    const dominioLimpo = dominio.trim().toLowerCase().replace(/^https?:\/\//, '')
    if (!dominioLimpo) {
      setErro('Informe um domínio válido')
      return
    }

    setCarregando(true)
    try {
      const res = await fetch('/api/domains', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ domain: dominioLimpo }),
      })

      const data = await res.json()

      if (!res.ok) {
        setErro(data.mensagem || 'Erro ao adicionar domínio')
        return
      }

      setDominio('')
      onSucesso()
    } catch {
      setErro('Erro de conexão. Tente novamente.')
    } finally {
      setCarregando(false)
    }
  }

  function handleFechar() {
    setDominio('')
    setErro('')
    onFechar()
  }

  return (
    <Dialog open={aberto} onOpenChange={handleFechar}>
      <DialogContent className="border border-white/10 bg-zinc-900 text-white sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-400">
              <Globe className="h-5 w-5" />
            </div>
            <div>
              <DialogTitle className="text-white">Adicionar Domínio</DialogTitle>
              <DialogDescription className="text-white/50">
                Configure um domínio personalizado para seus links
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="dominio" className="text-white/80">
              Domínio
            </Label>
            <Input
              id="dominio"
              type="text"
              placeholder="links.suaempresa.com.br"
              value={dominio}
              onChange={(e) => setDominio(e.target.value)}
              className="border-white/10 bg-white/5 text-white placeholder:text-white/30 focus:border-emerald-500/50"
              disabled={carregando}
            />
            {erro && <p className="text-sm text-red-400">{erro}</p>}
          </div>

          <div className="rounded-xl border border-white/10 bg-white/5 p-4 space-y-2">
            <p className="text-sm font-medium text-white/70">Como funciona?</p>
            <ol className="space-y-1 text-xs text-white/50 list-decimal list-inside">
              <li>Adicione o domínio aqui</li>
              <li>Copie o token de verificação gerado</li>
              <li>Adicione um registro TXT no DNS do domínio</li>
              <li>Clique em &quot;Verificar&quot; para ativar</li>
            </ol>
          </div>

          <div className="flex gap-3 justify-end">
            <Button
              type="button"
              variant="ghost"
              onClick={handleFechar}
              disabled={carregando}
              className="text-white/60 hover:text-white"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={carregando || !dominio.trim()}
              className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2"
            >
              {carregando ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Adicionando...
                </>
              ) : (
                <>
                  <Globe className="h-4 w-4" />
                  Adicionar Domínio
                </>
              )}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
