import { NextRequest, NextResponse } from 'next/server'
import { obterSessao } from '@/lib/auth'
import { enviarEmailFeedbackAdmin } from '@/lib/notifications'

export async function POST(request: NextRequest) {
  try {
    const sessao = await obterSessao()
    
    // Apenas influenciadores (ou admins para teste) podem enviar feedback por aqui
    if (!sessao || (sessao.role !== 'influencer' && sessao.role !== 'admin')) {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 403 })
    }

    const { mensagem } = await request.json()

    if (!mensagem || mensagem.length < 10) {
      return NextResponse.json({ mensagem: 'Feedback muito curto' }, { status: 400 })
    }

    // Enviar e-mail para o admin
    await enviarEmailFeedbackAdmin(sessao.nome, sessao.email, mensagem)

    return NextResponse.json({ mensagem: 'Feedback enviado com sucesso! Obrigado pela sua contribuição.' })
  } catch (error) {
    console.error('[POST /api/feedback]', error)
    return NextResponse.json({ mensagem: 'Erro ao enviar feedback' }, { status: 500 })
  }
}
