'use server'

import { cookies } from 'next/headers'
import { createServerSupabaseClient } from '@/lib/supabase'

export async function verificarSenhaRelatorio(reportId: string, senhaTentativa: string) {
  const supabase = createServerSupabaseClient()
  
  const { data: relatorio } = await supabase
    .from('relatorios')
    .select('senha_hash')
    .eq('id', reportId)
    .single()

  if (!relatorio) return { success: false, error: 'Relatório não encontrado' }

  // Comparação simples (Em produção idealmente usar bcrypt)
  if (relatorio.senha_hash === senhaTentativa) {
    const cookieStore = await cookies()
    cookieStore.set(`report_auth_${reportId}`, 'true', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24, // 24 horas de sessão
      path: '/',
    })
    return { success: true }
  }

  return { success: false, error: 'Senha incorreta' }
}
