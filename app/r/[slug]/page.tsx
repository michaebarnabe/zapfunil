import { notFound, redirect } from 'next/navigation'
import { createServerSupabaseClient } from '@/lib/supabase'
import { gerarUrlWhatsApp, identificarOrigem, enriquecerMensagemWhatsApp } from '@/lib/utils'
import { calcularScore, detectarDevice } from '@/lib/analytics/intention-score'
import { headers } from 'next/headers'
import type { Metadata } from 'next'

interface PageProps {
  params: Promise<{ slug: string }>
  searchParams: Promise<Record<string, string>>
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  return { title: 'Redirecionando...' }
}

export default async function IntersticiaiPage({ params, searchParams }: PageProps) {
  const { slug } = await params
  const sp = await searchParams

  const supabase = createServerSupabaseClient()

  const { data: link } = await supabase
    .from('links')
    .select('numero_whatsapp, mensagem, pixel_meta_id, pixel_google_id, nome_link, mensagem_contexto')
    .eq('slug', slug.toLowerCase())
    .eq('ativo', true)
    .single()

  if (!link) notFound()

  const linkAny = link as any

  // --- Inteligência de Mensagem (se habilitado) ---
  let mensagemFinal = linkAny.mensagem
  if (linkAny.mensagem_contexto) {
    const head = await headers()
    const userAgent = head.get('user-agent') || ''
    const referrer = head.get('referer') || ''
    const ip = head.get('x-forwarded-for')?.split(',')[0]?.trim() || ''

    const device = detectarDevice(userAgent)
    const { score } = calcularScore({ deviceType: device, cliquesIpCount: 1 })
    
    // Geo rápida via headers da Vercel (fallback para string vazia se não houver)
    const cidade = head.get('x-vercel-ip-city')
    const estado = head.get('x-vercel-ip-country-region')

    mensagemFinal = enriquecerMensagemWhatsApp(linkAny.mensagem, {
      score,
      origem: identificarOrigem(referrer),
      cidade: cidade,
      estado: estado
    })
  }

  const whatsappUrl = gerarUrlWhatsApp(linkAny.numero_whatsapp, mensagemFinal)
  const metaPixelId = linkAny.pixel_meta_id || ''
  const googlePixelId = linkAny.pixel_google_id || ''

  return (
    <html lang="pt-BR">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Aguarde...</title>

        {/* Meta Pixel */}
        {metaPixelId && (
          <>
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  !function(f,b,e,v,n,t,s)
                  {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
                  n.callMethod.apply(n,arguments):n.queue.push(arguments)};
                  if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
                  n.queue=[];t=b.createElement(e);t.async=!0;
                  t.src=v;s=b.getElementsByTagName(e)[0];
                  s.parentNode.insertBefore(t,s)}(window, document,'script',
                  'https://connect.facebook.net/en_US/fbevents.js');
                  fbq('init', '${metaPixelId}');
                  fbq('track', 'Lead');
                `,
              }}
            />
            <noscript>
              <img
                height="1"
                width="1"
                style={{ display: 'none' }}
                src={`https://www.facebook.com/tr?id=${metaPixelId}&ev=Lead&noscript=1`}
                alt=""
              />
            </noscript>
          </>
        )}

        {/* Google Ads */}
        {googlePixelId && (
          <>
            <script async src={`https://www.googletagmanager.com/gtag/js?id=${googlePixelId}`} />
            <script
              dangerouslySetInnerHTML={{
                __html: `
                  window.dataLayer = window.dataLayer || [];
                  function gtag(){dataLayer.push(arguments);}
                  gtag('js', new Date());
                  gtag('config', '${googlePixelId}');
                  gtag('event', 'conversion');
                `,
              }}
            />
          </>
        )}

        {/* Auto-redirect após 1.5s para dar tempo aos pixels */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
              setTimeout(function() {
                window.location.href = ${JSON.stringify(whatsappUrl)};
              }, 1500);
            `,
          }}
        />
      </head>
      <body style={{ margin: 0, fontFamily: 'system-ui, sans-serif', background: '#f9fafb' }}>
        <div style={{
          minHeight: '100vh',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '24px',
          padding: '24px',
        }}>
          {/* Logo / Branding */}
          <div style={{
            width: 64,
            height: 64,
            background: 'linear-gradient(135deg, #7C3AED, #6D28D9)',
            borderRadius: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 10px 30px rgba(124, 58, 237, 0.3)',
          }}>
            <svg width="32" height="32" viewBox="0 0 24 24" fill="white">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z" />
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.557 4.125 1.533 5.854L0 24l6.29-1.51A11.93 11.93 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.654-.5-5.187-1.374L3 21.5l.892-3.696A10 10 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
            </svg>
          </div>

          {/* Spinner */}
          <div style={{ textAlign: 'center' }}>
            <div style={{
              width: 40,
              height: 40,
              border: '3px solid #ede9fe',
              borderTopColor: '#7C3AED',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
              margin: '0 auto 16px',
            }} />
            <p style={{ color: '#374151', fontWeight: 700, fontSize: 18, margin: 0 }}>Preparando sua conversa...</p>
            <p style={{ color: '#9ca3af', fontSize: 14, marginTop: 6 }}>Você será redirecionado em instantes</p>
          </div>

          {/* Botão fallback */}
          <a
            href={whatsappUrl}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              background: '#25D366',
              color: 'white',
              fontWeight: 700,
              fontSize: 14,
              padding: '12px 24px',
              borderRadius: 12,
              textDecoration: 'none',
              boxShadow: '0 4px 14px rgba(37, 211, 102, 0.35)',
            }}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z" />
              <path d="M12 0C5.373 0 0 5.373 0 12c0 2.127.557 4.125 1.533 5.854L0 24l6.29-1.51A11.93 11.93 0 0012 24c6.627 0 12-5.373 12-12S18.627 0 12 0zm0 22c-1.885 0-3.654-.5-5.187-1.374L3 21.5l.892-3.696A10 10 0 012 12C2 6.477 6.477 2 12 2s10 4.477 10 10-4.477 10-10 10z" />
            </svg>
            Abrir WhatsApp agora
          </a>

          <style>{`
            @keyframes spin { to { transform: rotate(360deg); } }
          `}</style>
        </div>
      </body>
    </html>
  )
}
