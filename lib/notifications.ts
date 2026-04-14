import { TransactionalEmailsApi, TransactionalEmailsApiApiKeys, SendSms, TransactionalSmsApi, TransactionalSmsApiApiKeys } from '@getbrevo/brevo'

/**
 * Utilitário para envio de notificações transacionais via Brevo
 */

const apiKey = process.env.BREVO_API_KEY || ''
const senderEmail = process.env.BREVO_SENDER_EMAIL || 'contato@intellead.com.br'
const adminPhone = process.env.ADMIN_PHONE || '+5511949216688'

// API de Email
const emailApi = new TransactionalEmailsApi()
emailApi.setApiKey(TransactionalEmailsApiApiKeys.apiKey, apiKey)

// API de SMS
const smsApi = new TransactionalSmsApi()
smsApi.setApiKey(TransactionalSmsApiApiKeys.apiKey, apiKey)

interface Contact {
  name: string
  email: string
}

/**
 * Envia e-mail de boas-vindas após o cadastro
 */
export async function enviarEmailBoasVindas(email: string, nome: string) {
  if (!apiKey) return
  
  try {
    await emailApi.sendTransacEmail({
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
  } catch (error) {
    console.error('[Brevo Email] Erro ao enviar boas-vindas:', error)
  }
}

/**
 * Alerta de alteração de senha
 */
export async function enviarEmailAlertaSenha(email: string) {
  if (!apiKey) return

  try {
    await emailApi.sendTransacEmail({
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
  } catch (error) {
    console.error('[Brevo Email] Erro ao enviar alerta de senha:', error)
  }
}

/**
 * Confirmação de exclusão de conta
 */
export async function enviarEmailContaExcluida(email: string) {
  if (!apiKey) return

  try {
    await emailApi.sendTransacEmail({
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
  } catch (error) {
    console.error('[Brevo Email] Erro ao enviar confirmação de exclusão:', error)
  }
}

/**
 * Notifica o administrador via SMS sobre novos cadastros
 */
export async function enviarSMSAdminNovoCadastro(nome: string, email: string, plano: string) {
  if (!apiKey || !adminPhone) return

  try {
    await smsApi.sendTransacSms({
      sender: "INTEL LEAD",
      recipient: adminPhone,
      content: `INTEL LEAD: Novo cadastro! 🚀\nNome: ${nome}\nEmail: ${email}\nPlano: ${plano.toUpperCase()}`,
      type: "transactional"
    })
  } catch (error) {
    console.error('[Brevo SMS] Erro ao enviar SMS para admin:', error)
  }
}
