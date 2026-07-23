import { BrevoClient } from '@getbrevo/brevo'

/**
 * Utilitário para envio de notificações transacionais via Brevo (SDK v5)
 */

const apiKey = process.env.BREVO_API_KEY || ''
const senderEmail = process.env.BREVO_SENDER_EMAIL || 'no-replay@intellead.com.br'
const adminPhone = process.env.ADMIN_PHONE || '+5511949216688'

if (!apiKey) {
  console.warn('[Brevo Init] AVISO: A variável de ambiente BREVO_API_KEY está vazia ou não configurada! O envio de e-mails/SMS será ignorado.')
}

const brevo = new BrevoClient({ apiKey })
const brandColor = '#22c55e'
const fontFamily = "'Poppins', sans-serif"

/**
 * Layout base para todos os e-mails
 */
function emailLayout(content: string) {
  return `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700&display=swap');
        
        body { font-family: 'Poppins', sans-serif; color: #64748b; line-height: 1.6; margin: 0; padding: 0; font-size: 14px; background-color: #f8fafc; width: 100% !important; }
        table { border-collapse: collapse; }
        .wrapper { width: 100%; background-color: #f8fafc; padding: 40px 0; }
        .card-container { width: 100%; max-width: 600px; margin: 0 auto; text-align: center; }
        .card { background-color: #ffffff; padding: 48px; border-radius: 24px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03); display: inline-block; width: 100%; box-sizing: border-box; text-align: center; }
        .logo-wrap { margin-bottom: 40px; text-align: center; display: block; }
        .logo-box { width: 44px; height: 44px; background-color: ${brandColor}; border-radius: 12px; display: inline-block; vertical-align: middle; margin-right: 12px; text-align: center; line-height: 44px; }
        .logo-text { font-size: 24px; font-weight: 800; color: #0f172a; letter-spacing: -0.03em; display: inline-block; vertical-align: middle; }
        .logo-accent { color: ${brandColor}; }
        h1, h2 { color: #0f172a; font-weight: 700; font-size: 28px; margin: 0 0 16px; letter-spacing: -0.04em; }
        p { margin: 16px 0; color: #64748b; font-size: 15px; line-height: 1.6; }
        .button { background-color: ${brandColor}; color: #ffffff !important; padding: 18px 48px; border-radius: 50px; text-decoration: none; font-weight: 700; display: inline-block; margin: 32px 0; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; }
        .footer { padding-top: 40px; text-align: center; color: #94a3b8; font-size: 12px; }
        .direct-link { margin-top: 32px; padding-top: 32px; border-top: 1px solid #f1f5f9; word-break: break-all; color: #94a3b8; font-size: 12px; }
        .direct-link a { color: ${brandColor}; text-decoration: none; }
      </style>
    </head>
    <body>
      <div class="wrapper">
        <table cellpadding="0" cellspacing="0" border="0" width="100%">
          <tr>
            <td align="center" style="padding: 0 20px;">
              <div class="card-container">
                <div class="card">
                  <div class="logo-wrap">
                    <div class="logo-box">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" style="display:block;">
                        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17"></polyline>
                        <polyline points="16 7 22 7 22 13"></polyline>
                      </svg>
                    </div>
                    <span class="logo-text">INTEL <span class="logo-accent">LEAD</span></span>
                  </div>
                  ${content}
                </div>
              </div>
            </td>
          </tr>
          <tr>
            <td class="footer">
              &copy; ${new Date().getFullYear()} <strong>INTEL LEAD</strong>. Todos os direitos reservados.
            </td>
          </tr>
        </table>
      </div>
    </body>
    </html>
  `
}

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
      htmlContent: emailLayout(`
        <h1>Olá, ${nome}!</h1>
        <p>Sua conta na <strong>INTEL LEAD</strong> foi criada com sucesso.</p>
        <p>Você já pode começar a transformar seus cliques em dados acionáveis e otimizar seus resultados.</p>
        <div style="text-align: center;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard" class="button">Acessar meu Dashboard</a>
        </div>
        <p>Se tiver qualquer dúvida, basta responder a este e-mail. Nossa equipe está à disposição para ajudar.</p>
        <p>Boas vendas!</p>
      `)
    })
    console.log('[Brevo Email] Sucesso ao enviar boas-vindas:', response)
  } catch (error: any) {
    console.error('[Brevo Email] Erro ao enviar boas-vindas:', error.response?.body || error.message || error)
  }
}

/**
 * Envia e-mail de boas-vindas para parceiros (influenciadores)
 */
export async function enviarEmailBoasVindasInfluencer(email: string, nome: string, link: string) {
  if (!apiKey) return

  try {
    const response = await brevo.transactionalEmails.sendTransacEmail({
      subject: "Seja bem-vindo à nossa plataforma",
      sender: { name: "INTEL LEAD", email: senderEmail },
      to: [{ email, name: nome }],
      htmlContent: emailLayout(`
        <h1>Olá, ${nome}!</h1>
        <p>É um prazer ter você conosco na <strong>INTEL LEAD</strong>.</p>
        <p>Nossa plataforma é focada em <strong>Analytics Intelligence para WhatsApp</strong>. Transformamos seus cliques em dados reais, permitindo que você entenda exatamente quem é seu público, de onde eles vêm e qual a intenção de cada clique.</p>
        <p>Você terá acesso a relatórios detalhados, geolocalização, tracking de UTMs e muito mais para otimizar suas conversões.</p>
        <p>Para começar, clique no botão abaixo para definir sua senha e completar seu cadastro:</p>
        <div style="text-align: center;">
          <a href="${link}" class="button">Completar meu Cadastro</a>
        </div>
        <p>Seja muito bem-vindo e conte conosco para escalar seus resultados!</p>
      `)
    })
    console.log('[Brevo Email] Sucesso ao enviar boas-vindas influencer:', response)
  } catch (error: any) {
    console.error('[Brevo Email] Erro ao enviar boas-vindas influencer:', error.response?.body || error.message || error)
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
      htmlContent: emailLayout(`
        <h2>Segurança da Conta</h2>
        <p>Olá,</p>
        <p>Este é um aviso de que a senha da sua conta na <strong>INTEL LEAD</strong> foi alterada recentemente.</p>
        <p>Se foi você quem realizou essa alteração, pode desconsiderar este e-mail com segurança.</p>
        <p><strong>Caso não tenha sido você, entre em contato com nosso suporte imediatamente para protegermos seus dados.</strong></p>
      `)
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
      htmlContent: emailLayout(`
        <h2>Conta encerrada</h2>
        <p>Sentimos muito em ver você partir.</p>
        <p>Sua conta e todos os seus dados vinculados foram removidos permanentemente da <strong>INTEL LEAD</strong> conforme solicitado.</p>
        <p>Esperamos te ver de volta em um futuro próximo!</p>
      `)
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
 * Envia notificação por e-mail para o Administrador sobre novo cadastro
 */
export async function enviarEmailAdminNovoCadastro(nome: string, email: string) {
  if (!apiKey) return

  try {
    const response = await brevo.transactionalEmails.sendTransacEmail({
      subject: `🚨 Novo Cadastro: ${nome}`,
      sender: { name: "Sistema INTEL LEAD", email: senderEmail },
      to: [{ email: senderEmail, name: "Admin INTEL LEAD" }],
      htmlContent: emailLayout(`
        <h2>Novo Usuário Registrado</h2>
        <p>Um novo usuário acabou de se cadastrar na plataforma.</p>
        <p><strong>Nome:</strong> ${nome}</p>
        <p><strong>E-mail:</strong> ${email}</p>
        <p><strong>Data:</strong> ${new Date().toLocaleString('pt-BR')}</p>
      `)
    })
    console.log('[Brevo Email] Alerta de cadastro enviado para admin:', response)
  } catch (error: any) {
    console.error('[Brevo Email] Erro ao alertar cadastro:', error.response?.body || error.message || error)
  }
}

/**
 * Envia notificação por e-mail para o Administrador sobre nova assinatura (plano PRO)
 */
export async function enviarEmailAdminNovoPlano(nome: string, email: string, valor: string) {
  if (!apiKey) return

  try {
    const response = await brevo.transactionalEmails.sendTransacEmail({
      subject: `💰 Nova Venda PRO: ${nome}`,
      sender: { name: "Sistema INTEL LEAD", email: senderEmail },
      to: [{ email: senderEmail, name: "Admin INTEL LEAD" }],
      htmlContent: emailLayout(`
        <h2>Nova Assinatura Recebida!</h2>
        <p>O usuário <strong>${nome}</strong> (${email}) acabou de assinar o plano PRO.</p>
        <p><strong>Valor:</strong> ${valor}</p>
        <p><strong>Data:</strong> ${new Date().toLocaleString('pt-BR')}</p>
        <div style="text-align: center;">
          <a href="${process.env.NEXT_PUBLIC_APP_URL}/gestao" class="button">Ver no Painel</a>
        </div>
      `)
    })
    console.log('[Brevo Email] Alerta de assinatura enviado para admin:', response)
  } catch (error: any) {
    console.error('[Brevo Email] Erro ao alertar assinatura:', error.response?.body || error.message || error)
  }
}

export async function enviarEmailRecuperacaoSenha(email: string, nome: string, link: string) {
  if (!apiKey) {
    console.error(`[Brevo Email] Erro ao tentar enviar recuperação de senha para ${email}: a variável de ambiente BREVO_API_KEY não foi configurada no servidor.`)
    return
  }

  try {
    console.log(`[Brevo Email] Tentando enviar recuperação para: ${email} via ${senderEmail}`)
    const response = await brevo.transactionalEmails.sendTransacEmail({
      subject: "Crie uma nova senha - INTEL LEAD",
      sender: { name: "Suporte INTEL LEAD", email: senderEmail },
      to: [{ email, name: nome }],
      htmlContent: emailLayout(`
        <h1>Crie uma nova senha</h1>
        <p>Olá, <strong>${nome}</strong>!</p>
        <p>Você solicitou uma nova senha para acessar o painel de controle da <strong>INTEL LEAD</strong>. Então é só clicar no botão abaixo e criar uma nova :)</p>
        <div style="text-align: center;">
          <a href="${link}" class="button">Criar Nova Senha</a>
        </div>
        <div class="direct-link">
          Se preferir, copie e cole este link no seu navegador:<br />
          <a href="${link}">${link}</a>
        </div>
      `)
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

/**
 * Envia feedback do parceiro para o administrador
 */
export async function enviarEmailFeedbackAdmin(nome: string, email: string, mensagem: string) {
  if (!apiKey) return

  try {
    const response = await brevo.transactionalEmails.sendTransacEmail({
      subject: `Novo Feedback de Parceiro: ${nome}`,
      sender: { name: "Sistema ZapFunil", email: senderEmail },
      to: [{ email: senderEmail, name: "Admin ZapFunil" }],
      htmlContent: emailLayout(`
        <h2>Novo Feedback Recebido</h2>
        <p><strong>De:</strong> ${nome} (${email})</p>
        <p><strong>Mensagem:</strong></p>
        <div style="background-color: #f1f5f9; padding: 20px; border-radius: 12px; font-style: italic;">
          "${mensagem}"
        </div>
        <p>Este feedback foi enviado através do formulário exclusivo para parceiros no dashboard.</p>
      `)
    })
    console.log('[Brevo Email] Feedback enviado para admin:', response)
  } catch (error: any) {
    console.error('[Brevo Email] Erro ao enviar feedback para admin:', error.response?.body || error.message || error)
  }
}
