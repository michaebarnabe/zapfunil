export interface SessionData {
  userId: string
  agencia_id?: string | null
  email: string
  nome: string
  plano: string
  role: 'user' | 'admin' | 'influencer'
  telefone?: string | null
  trial_expires_at?: string | null
  pro_expires_at?: string | null
  cancela_ao_final?: boolean
  isTrialActive?: boolean
}

const JWT_SECRET = process.env.JWT_SECRET || 'dev_fallback_secret_zapfunil_32chars_min_length'

/**
 * Gera uma assinatura HMAC-SHA256 segura para o payload base64.
 */
export async function gerarAssinatura(data: string): Promise<string> {
  const encoder = new TextEncoder()
  const keyData = encoder.encode(JWT_SECRET)
  
  const key = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  
  const signature = await crypto.subtle.sign(
    'HMAC',
    key,
    encoder.encode(data)
  )
  
  // Converte ArrayBuffer para string hexadecimal
  return Array.from(new Uint8Array(signature))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * Verifica se a assinatura do payload é válida.
 */
export async function verificarAssinatura(data: string, signature: string): Promise<boolean> {
  try {
    const expected = await gerarAssinatura(data)
    return expected === signature
  } catch {
    return false
  }
}

/**
 * Desestrutura, valida a assinatura e decodifica o cookie de sessão.
 */
export async function desestruturarSessao(cookieValue: string): Promise<SessionData | null> {
  if (!cookieValue) return null
  
  const parts = cookieValue.split('.')
  if (parts.length !== 2) return null
  
  const [payloadB64, signature] = parts
  
  const isValid = await verificarAssinatura(payloadB64, signature)
  if (!isValid) return null
  
  try {
    const decoded = Buffer.from(payloadB64, 'base64').toString('utf-8')
    return JSON.parse(decoded) as SessionData
  } catch {
    return null
  }
}
