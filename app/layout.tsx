import type { Metadata } from 'next'
import { Analytics } from '@vercel/analytics/react'
import GoogleAnalytics from '../components/analytics/GoogleAnalytics'
import { Outfit, Plus_Jakarta_Sans } from 'next/font/google'
import './globals.css'
import { Toaster } from 'sonner'
import { headers } from 'next/headers'
import { createServerSupabaseClient } from '@/lib/supabase'

const outfit = Outfit({
  subsets: ['latin'],
  variable: '--font-outfit',
})

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  variable: '--font-jakarta',
})

export async function generateMetadata(): Promise<Metadata> {
  const headersList = await headers()
  const host = headersList.get('x-intellead-host') || ''

  let title = 'INTEL LEAD — O Micro CRM e Analytics Definitivo para WhatsApp'
  let description = 'Descubra a intenção de compra antes do primeiro "Oi". O IntelLead captura leads, monitora origens e entrega insights precisos com IA para agências escalarem vendas no WhatsApp.'
  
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

  const canonicalUrl = host && !host.includes('vercel.app') && !host.includes('localhost')
    ? `https://${host}`
    : 'https://intellead.com.br'

  return {
    metadataBase: new URL('https://intellead.com.br'),
    title: {
      default: title,
      template: `%s | ${title.split('—')[0].trim()}`,
    },
    description,
    keywords: ['WhatsApp', 'link WhatsApp', 'rastreamento', 'funil de vendas', 'leads', 'marketing digital'],
    robots: { index: true, follow: true },
    alternates: {
      canonical: canonicalUrl,
      languages: {
        'pt-BR': canonicalUrl,
      },
    },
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
    <html lang="pt-BR" className={`${outfit.variable} ${jakarta.variable}`}>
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
      <body className="bg-gray-50 text-gray-900 antialiased font-sans selection:bg-brand-500/30">
        {children}
        <Analytics />
        <Toaster position="top-right" richColors />
      </body>
    </html>
  )
}
