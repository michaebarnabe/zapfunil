'use client'

import { useEffect, useRef } from 'react'
import QRCode from 'qrcode'
import { Button } from '@/components/ui/button'
import { Download } from 'lucide-react'

interface QRCodeDisplayProps {
  url: string
}

export function QRCodeDisplay({ url }: QRCodeDisplayProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (canvasRef.current) {
      QRCode.toCanvas(canvasRef.current, url, {
        width: 180,
        margin: 2,
        color: {
          dark: '#111827',
          light: '#ffffff',
        },
      })
    }
  }, [url])

  function baixarQRCode() {
    const canvas = canvasRef.current
    if (!canvas) return
    const link = document.createElement('a')
    link.download = 'qrcode-intellead.png'
    link.href = canvas.toDataURL()
    link.click()
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="rounded-xl border border-gray-100 p-3 bg-white shadow-sm">
        <canvas ref={canvasRef} />
      </div>
      <Button
        size="sm"
        variant="secondary"
        onClick={baixarQRCode}
        id="btn-baixar-qrcode"
      >
        <Download className="h-3.5 w-3.5" />
        Baixar QR Code
      </Button>
    </div>
  )
}
