import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'sonner'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: {
    default: 'ZapFunil — Links inteligentes de WhatsApp',
    template: '%s | ZapFunil',
  },
  description: 'Crie links inteligentes de WhatsApp com mensagens automáticas, rastreamento de cliques e funil de origem do lead. Converta mais clientes com o ZapFunil.',
  keywords: ['WhatsApp', 'link WhatsApp', 'rastreamento', 'funil de vendas', 'leads', 'marketing digital'],
  authors: [{ name: 'ZapFunil' }],
  creator: 'ZapFunil',
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: process.env.NEXT_PUBLIC_APP_URL,
    title: 'ZapFunil — Links inteligentes de WhatsApp',
    description: 'Crie links de WhatsApp com mensagens automáticas e rastreie seus leads.',
    siteName: 'ZapFunil',
  },
  robots: {
    index: true,
    follow: true,
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="bg-gray-50 text-gray-900 antialiased">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  )
}
