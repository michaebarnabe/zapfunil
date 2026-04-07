'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Copy, Check } from 'lucide-react'

interface CopyButtonProps {
  text: string
  id?: string
  className?: string
}

export function CopyButton({ text, id, className }: CopyButtonProps) {
  const [copiado, setCopiado] = useState(false)

  async function copiar() {
    await navigator.clipboard.writeText(text)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 2000)
  }

  return (
    <Button
      size="sm"
      variant={copiado ? 'primary' : 'secondary'}
      onClick={copiar}
      className={className}
      id={id}
    >
      {copiado ? (
        <>
          <Check className="h-3.5 w-3.5" />
          Copiado!
        </>
      ) : (
        <>
          <Copy className="h-3.5 w-3.5" />
          Copiar
        </>
      )}
    </Button>
  )
}
