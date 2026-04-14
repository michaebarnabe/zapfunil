import { NextResponse } from 'next/server'
import { enviarEmailBoasVindas, enviarSMSAdminNovoCadastro } from '@/lib/notifications'
import { obterSessao } from '@/lib/auth'

export async function GET(req: Request) {
  const sessao = await obterSessao()
  if (!sessao || sessao.role !== 'admin') {
    return NextResponse.json({ error: 'Apenas admins podem testar notificações' }, { status: 403 })
  }

  const { searchParams } = new URL(req.url)
  const type = searchParams.get('type') // 'email' ou 'sms'

  try {
    if (type === 'email') {
      await enviarEmailBoasVindas(sessao.email, sessao.nome)
      return NextResponse.json({ success: 'Email de boas-vindas enviado para ' + sessao.email })
    }

    if (type === 'sms') {
      await enviarSMSAdminNovoCadastro(sessao.nome, sessao.email, 'plano_teste')
      return NextResponse.json({ success: 'SMS de alerta enviado para o administrador' })
    }

    return NextResponse.json({ error: 'Especifique type=email ou type=sms' }, { status: 400 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
