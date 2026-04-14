'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Share2, Check, Copy } from 'lucide-react'
import { toast } from 'sonner'

interface ShareReportButtonProps {
  token: string
  nomeLink: string
}

export function ShareReportButton({ token, nomeLink }: ShareReportButtonProps) {
  const [copied, setCopied] = useState(false)
  
  const reportUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/relatorio/${token}`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(reportUrl)
      setCopied(true)
      toast.success('Link do relatório copiado!')
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      toast.error('Erro ao copiar link')
    }
  }

  return (
    <div className="flex items-center gap-2">
      <Button 
        variant="secondary" 
        size="sm" 
        onClick={handleCopy}
        className="h-9 px-4 border-dashed border-brand-200 hover:border-brand-500 hover:bg-brand-50 text-brand-600 font-bold flex gap-2"
      >
        {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
        Compartilhar Relatório
      </Button>
    </div>
  )
}
