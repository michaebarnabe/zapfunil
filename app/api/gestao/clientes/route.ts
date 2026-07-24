import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { obterSessao, getCurrentDateBRT } from '@/lib/auth'

export async function GET() {
  try {
    const sessao = await obterSessao()

    // Segurança extra além do middleware
    if (!sessao || sessao.role !== 'admin') {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 403 })
    }

    const supabase = createServerSupabaseClient()

    // Busca todos os usuários com dados relevantes
    const { data: usuarios, error } = await (supabase
      .from('usuarios')
      .select('id, nome, email, telefone, role, data_criacao, plano_expiracao, plano, trial_expires_at')
      .order('data_criacao', { ascending: false }) as any)

    if (error) {
      console.error('Erro ao buscar clientes:', error)
      return NextResponse.json({ mensagem: 'Erro ao buscar dados' }, { status: 500 })
    }

    // Processa dados para o dashboard (contagens rápidas)
    const hoje = getCurrentDateBRT()
    const total = usuarios.length
    
    // Trial: qualquer usuário com trial_expires_at não expirado (plano free ou trial com trial_expires_at ativo)
    const trials = usuarios.filter((u: any) => {
      if (!u.trial_expires_at) return false
      const exp = new Date(u.trial_expires_at)
      return exp > hoje
    }).length
    
    const pros = usuarios.filter((u: any) => u.plano === 'pro').length
    
    // Usuários expirando em 3 dias
    const tresDias = new Date()
    tresDias.setDate(hoje.getDate() + 3)
    
    const expirando = usuarios.filter((u: any) => {
      let expDate = null
      if (u.plano === 'trial' && u.trial_expires_at) {
        expDate = new Date(u.trial_expires_at)
      } else if (u.plano === 'pro' && u.plano_expiracao) {
        expDate = new Date(u.plano_expiracao)
      }
      if (!expDate) return false
      return expDate > hoje && expDate <= tresDias
    }).length

    // Contagem consolidada de domínios personalizados (Vercel tem limite de 100 no PRO)
    // Soma os domínios de redirecionamento (tabela domains) + domínios de white-label das agências (tabela agencias)
    const { count: dominiosCustomCount } = await supabase
      .from('domains')
      .select('*', { count: 'exact', head: true })

    const { data: agenciasDominios } = await supabase
      .from('agencias')
      .select('slug_dominio')

    const dominiosAgenciasCount = agenciasDominios
      ? agenciasDominios.filter((a: any) => a.slug_dominio && a.slug_dominio.trim() !== '').length
      : 0

    const totalDominios = (dominiosCustomCount || 0) + dominiosAgenciasCount

    return NextResponse.json({
      usuarios,
      metricas: {
        total,
        trials,
        pros,
        expirando,
        dominios: totalDominios
      }
    })
  } catch (error) {
    console.error('[GET /api/gestao/clientes]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}
