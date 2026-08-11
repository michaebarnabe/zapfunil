import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Combina classes Tailwind de forma segura (sem conflitos)
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Formata número de WhatsApp para o padrão internacional (somente dígitos)
 * Ex: (11) 99999-9999 → 5511999999999
 */
export function formatarNumeroWhatsApp(numero: string): string {
  const apenasDigitos = numero.replace(/\D/g, '')
  
  // Já tem código do país
  if (apenasDigitos.startsWith('55') && apenasDigitos.length >= 12) {
    return apenasDigitos
  }
  
  // Adiciona código do Brasil
  return `55${apenasDigitos}`
}

/**
 * Gera a URL completa do WhatsApp com mensagem pré-preenchida
 */
export function gerarUrlWhatsApp(numero: string, mensagem: string): string {
  const numeroFormatado = formatarNumeroWhatsApp(numero)
  const mensagemCodificada = encodeURIComponent(mensagem)
  return `https://wa.me/${numeroFormatado}?text=${mensagemCodificada}`
}

/**
 * Enriquece a mensagem com metadados do lead (Score, Origem, Local)
 */
export function enriquecerMensagemWhatsApp(
  mensagemBase: string,
  contexto: {
    score?: number
    origem?: string
    cidade?: string | null
    estado?: string | null
  }
): string {
  const { score, origem, cidade, estado } = contexto
  const local = cidade && estado ? `${cidade} - ${estado}` : (cidade || estado || 'Local Desconhecido')
  
  const footer = `\n---\n[Ref: ${origem || 'Direto'} | Score: ${score || '??'} | ${local}]`
  return `${mensagemBase}${footer}`
}

/**
 * Valida se um slug é válido (apenas letras minúsculas, números e hífens)
 */
export function validarSlug(slug: string): boolean {
  return /^[a-z0-9-]+$/.test(slug) && slug.length >= 2 && slug.length <= 50
}

/**
 * Normaliza um slug (remove acentos, converte para minúsculo, substitui espaços)
 */
export function normalizarSlug(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9-\s]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 50)
}

/**
 * Formata data para PT-BR
 */
export function formatarData(data: string): string {
  return new Date(data).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'America/Sao_Paulo',
  })
}

/**
 * Identifica a origem (referrer) de forma amigável
 */
export function identificarOrigem(referrer: string | null): string {
  if (!referrer) return 'Direto'
  
  // Fontes internas registradas (como QR Code via params)
  if (referrer.startsWith('internal:')) {
    const source = referrer.split(':')[1]
    if (source === 'qr') return 'QR Code'
    return source.charAt(0).toUpperCase() + source.slice(1)
  }

  const origens: Record<string, string> = {
    'instagram.com': 'Instagram',
    'facebook.com': 'Facebook',
    'twitter.com': 'Twitter / X',
    't.co': 'Twitter / X',
    'linkedin.com': 'LinkedIn',
    'tiktok.com': 'TikTok',
    'google.com': 'Google',
    'youtube.com': 'YouTube',
    'whatsapp.com': 'WhatsApp',
    'wa.me': 'WhatsApp',
  }
  
  try {
    const url = new URL(referrer)
    const hostname = url.hostname.replace('www.', '')
    
    for (const [dominio, nome] of Object.entries(origens)) {
      if (hostname.includes(dominio)) return nome
    }
    
    return hostname
  } catch {
    return referrer // Fallback para a string original se não for URL
  }
}

/**
 * Gera a URL pública de um link da plataforma INTEL LEAD
 * Resolve a prioridade: Domínio do Cliente > Domínio da Agência > Domínio do Sistema
 */
export function gerarUrlIntelLead(slug: string, cliente_slug?: string | null, agencia_dominio?: string | null): string {
  const baseUrlFallback = (
    process.env.NEXT_PUBLIC_APP_URL ||
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : null) ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : null) ||
    'http://localhost:3000'
  ).replace(/\/$/, '') 
  
  const protocol = baseUrlFallback.startsWith('http://') ? 'http://' : 'https://'
  const appDomain = baseUrlFallback.replace(/^https?:\/\//, '')

  // 1. Define o domínio base da agência
  let baseHost = appDomain
  if (agencia_dominio) {
    if (agencia_dominio.includes('.')) {
      // Agência usa domínio white-label (ex: agenciaabc.com.br)
      baseHost = agencia_dominio.replace(/^https?:\/\//, '').replace(/\/$/, '')
    } else {
      // Agência usa subdomínio da plataforma (ex: agenciaabc.zapfunil.com.br)
      baseHost = `${agencia_dominio}.${appDomain}`
    }
  }

  // 2. Anexa o subdomínio do cliente, se existir
  if (cliente_slug) {
    const cLimpo = cliente_slug.replace(/^https?:\/\//, '').replace(/\/$/, '').toLowerCase().trim()
    return `${protocol}${cLimpo}.${baseHost}/${slug}`
  }

  return `${protocol}${baseHost}/${slug}`
}

/**
 * Valida se uma URL é segura para redirecionamento.
 * Permite apenas caminhos relativos (mesma origem) ou domínios explicitamente autorizados (como WhatsApp).
 */
export function validarUrlRedirecionamento(urlAlvo: string, requestUrl: string): string {
  const fallbackUrl = new URL('/?link=invalido', requestUrl).toString()
  try {
    const url = new URL(urlAlvo, requestUrl)
    const allowedHosts = [
      'wa.me',
      'api.whatsapp.com',
      new URL(requestUrl).host
    ]
    if (process.env.NEXT_PUBLIC_APP_URL) {
      try {
        const appHost = new URL(process.env.NEXT_PUBLIC_APP_URL).host
        allowedHosts.push(appHost)
      } catch {}
    }
    
    // Se o host de destino está na lista permitida, a URL é segura
    if (allowedHosts.some(h => url.host === h || url.host.endsWith(`.${h}`))) {
      return urlAlvo
    }
    
    return fallbackUrl
  } catch {
    return fallbackUrl
  }
}

