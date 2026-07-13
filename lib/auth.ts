import { cookies } from 'next/headers'

const SESSION_COOKIE = 'intellead_session'
const TRIAL_DAYS = 14

export const TIMEZONE_BRT = 'America/Sao_Paulo'

export function getCurrentDateBRT(): Date {
  return new Date(new Date().toLocaleString('en-US', { timeZone: TIMEZONE_BRT }))
}

export function toISOStringBRT(date: Date): string {
  const brtDate = new Date(date.toLocaleString('en-US', { timeZone: TIMEZONE_BRT }))
  return brtDate.toISOString()
}

export function toBRTDate(date: Date | string): Date {
  const d = typeof date === 'string' ? new Date(date) : date
  return new Date(d.toLocaleString('en-US', { timeZone: TIMEZONE_BRT }))
}

export function getHourBRT(date: Date | string): number {
  return toBRTDate(date).getHours()
}

export function getDayOfWeekBRT(date: Date | string): number {
  return toBRTDate(date).getDay()
}

export function addDaysBRT(date: Date, days: number): Date {
  const result = new Date(date)
  result.setDate(result.getDate() + days)
  return result
}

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

export function isTrialValido(trialExpiresAt: string | null | undefined): boolean {
  if (!trialExpiresAt) return false
  const expires = new Date(trialExpiresAt)
  const now = getCurrentDateBRT()
  return expires > now
}

export function getDiasRestantesTrial(trialExpiresAt: string | null | undefined): number {
  if (!trialExpiresAt) return 0
  const expires = new Date(trialExpiresAt)
  const now = getCurrentDateBRT()
  const diffTime = expires.getTime() - now.getTime()
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return Math.max(0, diffDays)
}

export function getTrialExpirationDate(): string {
  const date = getCurrentDateBRT()
  date.setDate(date.getDate() + TRIAL_DAYS)
  return date.toISOString()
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
