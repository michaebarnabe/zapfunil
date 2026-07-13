import type { Metadata } from 'next'
import GoogleAnalytics from '../components/analytics/GoogleAnalytics'
import { Inter } from 'next/font/google'
import './globals.css'
import { Toaster } from 'sonner'
import { headers } from 'next/headers'
import { createServerSupabaseClient } from '@/lib/supabase'

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

export async function generateMetadata(): Promise<Metadata> {
  const headersList = await headers()
  const host = headersList.get('x-intellead-host') || ''

  let title = 'INTEL LEAD — Analytics Intelligence para WhatsApp'
  let description = 'A plataforma definitiva de inteligência para links de WhatsApp. Rastreie, analise e converta mais com INTEL LEAD.'
  
  if (host && !host.includes('vercel.app') && !host.includes('localhost')) {
    try {
      const supabase = createServerSupabaseClient()
      const { data: agencia } = await supabase
        .from('agencias')
        .select('nome_fantasia')
        .eq('slug_dominio', host)
        .single()

      if (agencia) {
        title = `${agencia.nome_fantasia} — Gestão de Leads`
        description = `Painel de analytics e gestão fornecido por ${agencia.nome_fantasia}.`
      }
    } catch (e) {
      // Falha silenciosa: usa o default
    }
  }

  return {
    title: {
      default: title,
      template: `%s | ${title.split('—')[0].trim()}`,
    },
    description,
    keywords: ['WhatsApp', 'link WhatsApp', 'rastreamento', 'funil de vendas', 'leads', 'marketing digital'],
    robots: { index: true, follow: true },
  }
}

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const headersList = await headers()
  const host = headersList.get('x-intellead-host') || ''
  
  let primaryColor = null

  if (host && !host.includes('vercel.app') && !host.includes('localhost')) {
    try {
      const supabase = createServerSupabaseClient()
      const { data: agencia } = await supabase
        .from('agencias')
        .select('cor_primaria')
        .eq('slug_dominio', host)
        .single()

      if (agencia && agencia.cor_primaria) {
        primaryColor = agencia.cor_primaria
      }
    } catch (e) {
      // Falha silenciosa
    }
  }

  return (
    <html lang="pt-BR" className={inter.variable}>
      <head>
        <GoogleAnalytics />
        {primaryColor && (
          <style>{`
            :root {
              --primary-color: ${primaryColor};
            }
          `}</style>
        )}
      </head>
      <body className="bg-gray-50 text-gray-900 antialiased">
        {children}
        <Toaster position="top-right" richColors />
      </body>
    </html>
  )
}
