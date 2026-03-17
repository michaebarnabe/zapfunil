import { cookies } from 'next/headers'

const SESSION_COOKIE = 'zapfunil_session'

export interface SessionData {
  userId: string
  email: string
  nome: string
  plano: string
}

/**
 * Cria uma sessão simples baseada em cookie (sem JWT externo)
 * Para produção real, use NextAuth.js ou Supabase Auth
 */
export async function criarSessao(data: SessionData): Promise<void> {
  const cookieStore = await cookies()
  const payload = Buffer.from(JSON.stringify(data)).toString('base64')
  cookieStore.set(SESSION_COOKIE, payload, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 dias
    path: '/',
  })
}

/**
 * Obtém dados da sessão atual
 */
export async function obterSessao(): Promise<SessionData | null> {
  try {
    const cookieStore = await cookies()
    const cookie = cookieStore.get(SESSION_COOKIE)
    if (!cookie) return null
    
    const decoded = Buffer.from(cookie.value, 'base64').toString('utf-8')
    return JSON.parse(decoded) as SessionData
  } catch {
    return null
  }
}

/**
 * Destrói a sessão (logout)
 */
export async function destruirSessao(): Promise<void> {
  const cookieStore = await cookies()
  cookieStore.delete(SESSION_COOKIE)
}
