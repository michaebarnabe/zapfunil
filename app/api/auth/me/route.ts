import { NextResponse } from 'next/server'
import { obterSessao, isTrialValido, getDiasRestantesTrial } from '@/lib/auth'

export const dynamic = 'force-dynamic'

export async function GET() {
  try {
    const sessao = await obterSessao()

    if (!sessao) {
      return NextResponse.json({ usuario: null }, { status: 401 })
    }

    const isPro = sessao.plano === 'pro' || isTrialValido(sessao.trial_expires_at)
    const diasRestantes = getDiasRestantesTrial(sessao.trial_expires_at)

    return NextResponse.json({
      usuario: {
        id: sessao.userId,
        nome: sessao.nome,
        email: sessao.email,
        plano: sessao.plano,
        role: sessao.role,
        telefone: sessao.telefone,
        trial_expires_at: sessao.trial_expires_at,
        isPro,
        diasRestantesTrial: diasRestantes,
      }
    })
  } catch (error) {
    console.error('[GET /api/auth/me]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}
