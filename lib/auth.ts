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

import { SessionData, gerarAssinatura, desestruturarSessao } from './auth-crypto'

export { type SessionData, desestruturarSessao }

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
 * Cria uma sessão simples baseada em cookie assinada digitalmente
 */
export async function criarSessao(data: SessionData): Promise<void> {
  const cookieStore = await cookies()
  const rawPayload = JSON.stringify(data)
  const payloadB64 = Buffer.from(rawPayload).toString('base64')
  const signature = await gerarAssinatura(payloadB64)
  const cookieValue = `${payloadB64}.${signature}`
  
  cookieStore.set(SESSION_COOKIE, cookieValue, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 60 * 60 * 24 * 7, // 7 dias
    path: '/',
  })
}

/**
 * Obtém dados da sessão atual validando a assinatura digital
 */
export async function obterSessao(): Promise<SessionData | null> {
  try {
    const cookieStore = await cookies()
    const cookie = cookieStore.get(SESSION_COOKIE)
    if (!cookie) return null
    
    return await desestruturarSessao(cookie.value)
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
