import type { Metadata } from 'next'
import GoogleAnalytics from '../components/analytics/GoogleAnalytics'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'sonner'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: {
    default: 'INTEL LEAD — Analytics Intelligence para WhatsApp',
    template: '%s | INTEL LEAD',
  },
  description: 'A plataforma definitiva de inteligência para links de WhatsApp. Rastreie, analise e converta mais com INTEL LEAD.',
  keywords: ['WhatsApp', 'link WhatsApp', 'rastreamento', 'funil de vendas', 'leads', 'marketing digital'],
  authors: [{ name: 'INTEL LEAD' }],
  creator: 'INTEL LEAD',
  publisher: 'INTEL LEAD',
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: 'https://intellead.com.br',
    title: 'INTEL LEAD — Analytics Intelligence para WhatsApp',
    description: 'Transforme seus links de WhatsApp em uma ferramenta poderosa de vendas com rastreamento e inteligência.',
    siteName: 'INTEL LEAD',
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
      <head>
        <GoogleAnalytics />
      </head>
      <body className="bg-gray-50 text-gray-900 antialiased">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  )
}
