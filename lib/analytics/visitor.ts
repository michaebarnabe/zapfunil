import { NextRequest } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

/**
 * Gera um fingerprint leve baseado em IP e User Agent.
 * Útil para identificar recorrência caso o cookie seja limpo.
 */
export function generateFingerprint(ip: string | null, userAgent: string | null): string {
  const raw = `${ip || 'unknown'}-${userAgent || 'generic'}`
  // Hash simples (pseudo-hash para evitar dependências pesadas no Edge)
  let hash = 0
  for (let i = 0; i < raw.length; i++) {
    const char = raw.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // Convert to 32bit integer
  }
  return `fp_${Math.abs(hash).toString(36)}`
}

/**
 * Utilitário para extrair dados básicos do visitante da requisição
 */
export function getVisitorData(request: NextRequest) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
             request.headers.get('x-real-ip') ||
             null
  const userAgent = request.headers.get('user-agent') || null
  
  return {
    ip,
    userAgent,
    fingerprint: generateFingerprint(ip, userAgent)
  }
}

/**
 * Detecta se o user agent pertence a um bot/crawler
 */
export function isBot(userAgent: string | null): boolean {
  if (!userAgent) return false
  const ua = userAgent.toLowerCase()
  return /bot|crawler|spider|google|baidu|bing|msn|teoma|slurp|yandex|chrome-lighthouse|facebookexternalhit|whatsapp|telegram|slack|discord|twitterbot|linkedinbot|embed/i.test(ua)
}

/**
 * Registra um evento na timeline do visitante.
 */
export async function trackVisitorEvent(params: {
  sessionId: string,
  event: 'page_view' | 'redirect_start' | 'whatsapp_open' | 'bounce' | 'return_visit' | 'high_intent' | 'lead_capture',
  slug?: string,
  metadata?: Record<string, any>
}) {
  const supabase = createServerSupabaseClient()
  
  const { error } = await supabase
    .from('visitor_events' as any)
    .insert({
      session_id: params.sessionId,
      event: params.event,
      slug: params.slug,
      metadata: params.metadata || {}
    })

  if (error) {
    console.error(`[TRACK_EVENT] Erro ao registrar ${params.event}:`, error)
  }
}

/**
 * Gera um token curto e único para identificar o clique/sessão de transição para o WhatsApp.
 */
export function generateClickToken(): string {
  const array = new Uint8Array(4)
  crypto.getRandomValues(array)
  return Array.from(array)
    .map(b => b.toString(36).padStart(2, '0'))
    .join('')
    .substring(0, 8)
    .toUpperCase()
}
