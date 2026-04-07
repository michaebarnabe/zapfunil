'use client'

import { useState } from 'react'
import { HelpCircle, CheckCircle2, AlertCircle, Loader2, Sparkles, Facebook, Globe, ExternalLink } from 'lucide-react'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface PixelHelperProps {
  idValue: string
  type: 'meta' | 'google'
}

export function PixelHelper({ idValue, type }: PixelHelperProps) {
  const [modalOpen, setModalOpen] = useState(false)
  const [validating, setValidating] = useState(false)
  const [status, setStatus] = useState<{ type: 'success' | 'error' | null, message: string }>({ type: null, message: '' })

  async function validarPixel() {
    if (!idValue) {
      setStatus({ type: 'error', message: 'Insira um ID para validar.' })
      return
    }

    setValidating(true)
    setStatus({ type: null, message: '' })

    try {
      const resp = await fetch('/api/pixel/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: idValue, type })
      })

      const data = await resp.json()

      if (data.valid) {
        setStatus({ type: 'success', message: data.mensagem })
      } else {
        setStatus({ type: 'error', message: data.mensagem || 'Falha na validação.' })
      }
    } catch {
      setStatus({ type: 'error', message: 'Erro de conexão ao validar.' })
    } finally {
      setValidating(false)
    }
  }

  return (
    <div className="flex flex-col gap-2 mt-1">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={validarPixel}
          disabled={validating || !idValue}
          className={cn(
            "text-[11px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-lg border flex items-center gap-1.5 transition-all",
            !idValue 
              ? "bg-gray-50 text-gray-400 border-gray-100 cursor-not-allowed"
              : "bg-white text-gray-700 border-gray-200 hover:border-brand-300 hover:text-brand-600 shadow-sm"
          )}
        >
          {validating ? (
            <>
              <Loader2 className="h-3 w-3 animate-spin" />
              Testando Conexão...
            </>
          ) : (
            <>
              <Globe className="h-3 w-3" />
              Validar Conexão
            </>
          )}
        </button>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="text-xs text-brand-600 hover:text-brand-700 font-medium flex items-center gap-1"
        >
          <HelpCircle className="h-3.5 w-3.5" />
          Como encontrar meu ID?
        </button>
      </div>

      {status.type && (
        <div className={cn(
          "text-[11px] px-3 py-2 rounded-lg border animate-in fade-in slide-in-from-top-1 duration-200 flex items-start gap-2",
          status.type === 'success' 
            ? "bg-emerald-50 border-emerald-100 text-emerald-700"
            : "bg-red-50 border-red-100 text-red-700"
        )}>
          {status.type === 'success' ? (
            <CheckCircle2 className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
          ) : (
            <AlertCircle className="h-3.5 w-3.5 mt-0.5 flex-shrink-0" />
          )}
          <span>{status.message}</span>
        </div>
      )}

      {/* Modal de Tutorial */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md bg-white border-gray-100">
          <DialogHeader>
            <div className="h-12 w-12 rounded-2xl bg-brand-50 flex items-center justify-center mb-4">
              {type === 'meta' ? (
                <Facebook className="h-6 w-6 text-[#1877F2]" />
              ) : (
                <Sparkles className="h-6 w-6 text-amber-500" />
              )}
            </div>
            <DialogTitle className="text-gray-900 text-xl">
              Configurando Pixel {type === 'meta' ? 'do Meta' : 'do Google Ads'}
            </DialogTitle>
            <DialogDescription className="text-gray-500">
              Siga os passos abaixo para encontrar o seu ID oficial.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 mt-4">
            {type === 'meta' ? (
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-full bg-brand-100 text-brand-700 text-xs font-bold flex items-center justify-center flex-shrink-0">1</div>
                  <p className="text-sm text-gray-600">Acesse o <strong>Gerenciador de Eventos</strong> da Meta.</p>
                </div>
                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-full bg-brand-100 text-brand-700 text-xs font-bold flex items-center justify-center flex-shrink-0">2</div>
                  <p className="text-sm text-gray-600">Selecione o seu Pixel na lista de Fontes de Dados.</p>
                </div>
                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-full bg-brand-100 text-brand-700 text-xs font-bold flex items-center justify-center flex-shrink-0">3</div>
                  <p className="text-sm text-gray-600">Clique na aba <strong>Configurações</strong>.</p>
                </div>
                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-full bg-brand-100 text-brand-700 text-xs font-bold flex items-center justify-center flex-shrink-0">4</div>
                  <p className="text-sm text-gray-600">Copie o número em <strong>Identificação do Pixel</strong> (ex: 1568...).</p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center flex-shrink-0">1</div>
                  <p className="text-sm text-gray-600">No Google Ads, vá em <strong>Ferramentas</strong> &gt; <strong>Conversões</strong>.</p>
                </div>
                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center flex-shrink-0">2</div>
                  <p className="text-sm text-gray-600">Clique na sua ação de conversão principal.</p>
                </div>
                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center flex-shrink-0">3</div>
                  <p className="text-sm text-gray-600">Em "Configuração da tag", selecione <strong>Usar o Gerenciador de Tags</strong>.</p>
                </div>
                <div className="flex gap-3">
                  <div className="h-6 w-6 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center flex-shrink-0">4</div>
                  <p className="text-sm text-gray-600">Copie o <strong>ID de conversão</strong> que começa com <strong>AW-</strong>.</p>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-gray-100">
              <Button 
                onClick={() => setModalOpen(false)}
                className="w-full"
              >
                Entendi, vou configurar
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  )
}
