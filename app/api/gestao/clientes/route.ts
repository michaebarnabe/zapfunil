import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { obterSessao } from '@/lib/auth'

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
      .select('id, nome, email, telefone, role, data_criacao, plano_expiracao, assinatura_data, plano')
      .order('data_criacao', { ascending: false }) as any)

    if (error) {
      console.error('Erro ao buscar clientes:', error)
      return NextResponse.json({ mensagem: 'Erro ao buscar dados' }, { status: 500 })
    }

    // Processa dados para o dashboard (contagens rápidas)
    const total = usuarios.length
    const trials = usuarios.filter((u: any) => u.plano === 'trial').length
    const pros = usuarios.filter((u: any) => u.plano === 'pro').length
    
    // Usuários expirando em 3 dias
    const hoje = new Date()
    const tresDias = new Date()
    tresDias.setDate(hoje.getDate() + 3)
    
    const expirando = usuarios.filter((u: any) => {
      if (!u.plano_expiracao) return false
      const exp = new Date(u.plano_expiracao)
      return exp > hoje && exp <= tresDias
    }).length

    return NextResponse.json({
      usuarios,
      metricas: {
        total,
        trials,
        pros,
        expirando
      }
    })
  } catch (error) {
    console.error('[GET /api/gestao/clientes]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}
