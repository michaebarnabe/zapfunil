'use client'

import { useState } from 'react'
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogDescription, 
  DialogFooter 
} from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { MessageSquare, Send } from 'lucide-react'
import { toast } from 'sonner'

interface FeedbackModalProps {
  isOpen: boolean
  setIsOpen: (open: boolean) => void
}

export function FeedbackModal({ isOpen, setIsOpen }: FeedbackModalProps) {
  const [mensagem, setMensagem] = useState('')
  const [enviando, setEnviando] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!mensagem.trim()) return

    setEnviando(true)
    try {
      const res = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mensagem })
      })

      if (res.ok) {
        toast.success('Feedback enviado com sucesso! Obrigado.')
        setMensagem('')
        setIsOpen(false)
      } else {
        const data = await res.json()
        toast.error(data.mensagem || 'Erro ao enviar feedback')
      }
    } catch (err) {
      toast.error('Erro de conexão ao enviar feedback')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-brand-500" />
            Enviar Feedback
          </DialogTitle>
          <DialogDescription>
            Sua opinião é fundamental para evoluirmos a plataforma. Compartilhe suas sugestões ou relate dificuldades.
          </DialogDescription>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4 py-4">
          <div className="space-y-2">
            <Textarea
              placeholder="Digite sua mensagem aqui... (mínimo 10 caracteres)"
              value={mensagem}
              onChange={(e) => setMensagem(e.target.value)}
              className="min-h-[120px] resize-none focus:ring-brand-500"
              required
            />
          </div>
          
          <DialogFooter>
            <Button 
              type="button" 
              variant="ghost" 
              onClick={() => setIsOpen(false)}
              disabled={enviando}
            >
              Cancelar
            </Button>
            <Button 
              type="submit" 
              disabled={enviando || mensagem.length < 10}
              className="gap-2 bg-brand-600 hover:bg-brand-700"
            >
              {enviando ? 'Enviando...' : (
                <>
                  Enviar Feedback
                  <Send className="h-4 w-4" />
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

// Nota: Preciso criar o componente Textarea se ele não existir
