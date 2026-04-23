import { BrevoClient } from '@getbrevo/brevo'

/**
 * Utilitário para envio de notificações transacionais via Brevo (SDK v5)
 */

const apiKey = process.env.BREVO_API_KEY || ''
const senderEmail = process.env.BREVO_SENDER_EMAIL || 'no-replay@intellead.com.br'
const adminPhone = process.env.ADMIN_PHONE || '+5511949216688'

const brevo = new BrevoClient({ apiKey })

/**
 * Envia e-mail de boas-vindas após o cadastro
 */
export async function enviarEmailBoasVindas(email: string, nome: string) {
  if (!apiKey) return

  try {
    const response = await brevo.transactionalEmails.sendTransacEmail({
      subject: "Bem-vindo à INTEL LEAD! 🚀",
      sender: { name: "INTEL LEAD", email: senderEmail },
      to: [{ email, name: nome }],
      htmlContent: `
        <html>
          <body>
            <h1>Olá, ${nome}!</h1>
            <p>Sua conta na <strong>INTEL LEAD</strong> foi criada com sucesso.</p>
            <p>Você já pode começar a transformar seus cliques em dados acionáveis.</p>
            <br />
            <p><a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" style="background: #7C3AED; color: white; padding: 12px 24px; border-radius: 8px; text-decoration: none; font-weight: bold;">Acessar meu Dashboard</a></p>
            <br />
            <p>Se tiver qualquer dúvida, basta responder a este e-mail.</p>
            <p>Boas vendas!</p>
          </body>
        </html>
      `
    })
    console.log('[Brevo Email] Sucesso ao enviar boas-vindas:', response)
  } catch (error: any) {
    console.error('[Brevo Email] Erro ao enviar boas-vindas:', error.response?.body || error.message || error)
  }
}

/**
 * Alerta de alteração de senha
 */
export async function enviarEmailAlertaSenha(email: string) {
  if (!apiKey) return

  try {
    const response = await brevo.transactionalEmails.sendTransacEmail({
      subject: "Sua senha foi alterada - INTEL LEAD",
      sender: { name: "Segurança INTEL LEAD", email: senderEmail },
      to: [{ email }],
      htmlContent: `
        <html>
          <body>
            <h2>Segurança da Conta</h2>
            <p>Olá, este é um aviso de que a senha da sua conta na INTEL LEAD foi alterada recentemente.</p>
            <p>Se foi você, pode desconsiderar este e-mail.</p>
            <p><strong>Caso não tenha sido você, entre em contato com nosso suporte imediatamente.</strong></p>
          </body>
        </html>
      `
    })
    console.log('[Brevo Email] Sucesso ao enviar alerta de senha:', response)
  } catch (error: any) {
    console.error('[Brevo Email] Erro ao enviar alerta de senha:', error.response?.body || error.message || error)
  }
}

/**
 * Confirmação de exclusão de conta
 */
export async function enviarEmailContaExcluida(email: string) {
  if (!apiKey) return

  try {
    const response = await brevo.transactionalEmails.sendTransacEmail({
      subject: "Confirmação de exclusão de conta - INTEL LEAD",
      sender: { name: "INTEL LEAD", email: senderEmail },
      to: [{ email }],
      htmlContent: `
        <html>
          <body>
            <h2>Conta encerrada</h2>
            <p>Sentimos muito em ver você partir.</p>
            <p>Sua conta e todos os seus dados foram removidos permanentemente conforme solicitado.</p>
            <p>Esperamos te ver de volta em um futuro próximo!</p>
          </body>
        </html>
      `
    })
    console.log('[Brevo Email] Sucesso ao enviar confirmação de exclusão:', response)
  } catch (error: any) {
    console.error('[Brevo Email] Erro ao enviar confirmação de exclusão:', error.response?.body || error.message || error)
  }
}

/**
 * Notifica o administrador via SMS sobre novos cadastros
 */
export async function enviarSMSAdminNovoCadastro(nome: string, email: string, plano: string) {
  if (!apiKey || !adminPhone) return

  try {
    await brevo.transactionalSms.sendTransacSms({
      sender: "INTELLEAD",
      recipient: adminPhone,
      content: `INTEL LEAD: Novo cadastro!\nNome: ${nome}\nEmail: ${email}\nPlano: ${plano.toUpperCase()}`,
      type: "transactional"
    })
  } catch (error) {
    console.error('[Brevo SMS] Erro ao enviar SMS para admin:', error)
  }
}

/**
 * Envia e-mail de recuperação de senha
 */
export async function enviarEmailRecuperacaoSenha(email: string, nome: string, link: string) {
  if (!apiKey) return

  try {
    console.log(`[Brevo Email] Tentando enviar recuperação para: ${email} via ${senderEmail}`)
    const response = await brevo.transactionalEmails.sendTransacEmail({
      subject: "Recuperação de Senha - INTEL LEAD",
      sender: { name: "Suporte INTEL LEAD", email: senderEmail },
      to: [{ email, name: nome }],
      htmlContent: `
        <html>
          <body style="font-family: sans-serif; color: #333; line-height: 1.6;">
            <div style="max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eee; border-radius: 12px;">
              <h2 style="color: #7C3AED;">Recuperação de Senha</h2>
              <p>Olá, <strong>${nome}</strong>!</p>
              <p>Recebemos uma solicitação para redefinir a senha da sua conta na <strong>INTEL LEAD</strong>.</p>
              <p>Para criar uma nova senha, clique no botão abaixo:</p>
              <br />
              <p style="text-align: center;">
                <a href="${link}" style="background: #7C3AED; color: white; padding: 14px 28px; border-radius: 10px; text-decoration: none; font-weight: bold; display: inline-block;">Redefinir minha senha</a>
              </p>
              <br />
              <p>Este link é válido por <strong>1 hora</strong>.</p>
              <p>Se você não solicitou esta alteração, pode ignorar este e-mail com segurança.</p>
              <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;" />
              <p style="font-size: 12px; color: #999;">Equipe INTEL LEAD</p>
            </div>
          </body>
        </html>
      `
    })
    console.log('[Brevo Email] Sucesso ao enviar recuperação de senha:', response)
  } catch (error: any) {
    console.error('[Brevo Email] Erro detalhado ao enviar recuperação de senha:', {
      message: error.message,
      body: error.response?.body,
      status: error.response?.statusCode
    })
  }
}
