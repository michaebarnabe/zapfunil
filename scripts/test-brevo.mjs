/**
 * Script de diagnóstico do Brevo - Teste de envio de email
 * Uso: node scripts/test-brevo.mjs
 */

// Lê o .env.local manualmente
import { readFileSync } from 'fs'
import { join, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const envPath = join(__dirname, '..', '.env.local')

// Parse simples do .env.local
const envVars = {}
try {
  const content = readFileSync(envPath, 'utf-8')
  for (const line of content.split('\n')) {
    const trimmed = line.trim()
    if (!trimmed || trimmed.startsWith('#')) continue
    const eqIdx = trimmed.indexOf('=')
    if (eqIdx === -1) continue
    const key = trimmed.slice(0, eqIdx).trim()
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, '')
    envVars[key] = val
  }
  console.log('✅ .env.local carregado com sucesso')
} catch (e) {
  console.error('❌ Erro ao ler .env.local:', e.message)
  process.exit(1)
}

const API_KEY = envVars.BREVO_API_KEY
const SENDER_EMAIL = envVars.BREVO_SENDER_EMAIL || 'no-replay@intellead.com.br'
const TEST_EMAIL = 'mayconbarnabe@gmail.com'

console.log('\n========== DIAGNÓSTICO BREVO ==========')
console.log(`🔑 API Key (primeiros 20 chars): ${API_KEY?.slice(0, 20)}...`)
console.log(`📧 Sender Email: ${SENDER_EMAIL}`)
console.log(`📬 Destino do teste: ${TEST_EMAIL}`)
console.log(`🏷️  Tipo de chave detectado: ${API_KEY?.startsWith('xkeysib-') ? '✅ REST (xkeysib-)' : API_KEY?.startsWith('xsmtpsib-') ? '⚠️  SMTP (xsmtpsib-) - INCOMPATÍVEL com SDK REST!' : '❓ Desconhecido'}`)
console.log('=======================================\n')

if (!API_KEY) {
  console.error('❌ BREVO_API_KEY não encontrada no .env.local!')
  process.exit(1)
}

// Teste 1: Verificar conta via API REST
console.log('🔍 TESTE 1: Verificando autenticação na API Brevo...')
try {
  const accountRes = await fetch('https://api.brevo.com/v3/account', {
    headers: {
      'api-key': API_KEY,
      'Content-Type': 'application/json'
    }
  })
  
  const accountData = await accountRes.json()
  
  if (accountRes.ok) {
    console.log('✅ Autenticação OK!')
    console.log(`   → Conta: ${accountData.email}`)
    console.log(`   → Empresa: ${accountData.companyName}`)
    console.log(`   → Plano: ${accountData.plan?.[0]?.type || 'N/A'}`)
    console.log(`   → Emails restantes no mês: ${accountData.plan?.[0]?.creditsType || 'N/A'}`)
  } else {
    console.error(`❌ Falha na autenticação! Status: ${accountRes.status}`)
    console.error('   Resposta:', JSON.stringify(accountData, null, 2))
    console.log('\n💡 Dica: Se o erro for 401, gere uma nova chave em app.brevo.com → SMTP & API → API Keys')
    console.log('        A chave deve começar com "xkeysib-" (não "xsmtpsib-")')
    process.exit(1)
  }
} catch (e) {
  console.error('❌ Erro de rede ao conectar ao Brevo:', e.message)
  process.exit(1)
}

// Teste 2: Verificar senders autorizados
console.log('\n🔍 TESTE 2: Verificando remetentes autorizados...')
try {
  const sendersRes = await fetch('https://api.brevo.com/v3/senders', {
    headers: { 'api-key': API_KEY }
  })
  const sendersData = await sendersRes.json()
  
  if (sendersRes.ok) {
    console.log('✅ Remetentes autorizados:')
    for (const s of (sendersData.senders || [])) {
      const status = s.active ? '✅ ATIVO' : '❌ INATIVO'
      console.log(`   → ${s.email} ${status}`)
    }
    
    const senderAutorizado = (sendersData.senders || []).find(s => s.email === SENDER_EMAIL)
    if (!senderAutorizado) {
      console.warn(`\n⚠️  AVISO: O remetente "${SENDER_EMAIL}" NÃO está na lista de senders autorizados!`)
      console.log('   → Isso vai causar erro de envio. Adicione em: app.brevo.com → Senders & IP → Senders')
    } else if (!senderAutorizado.active) {
      console.warn(`\n⚠️  AVISO: O remetente "${SENDER_EMAIL}" existe mas está INATIVO!`)
    } else {
      console.log(`\n✅ Remetente "${SENDER_EMAIL}" está autorizado e ativo.`)
    }
  } else {
    console.error('❌ Erro ao listar senders:', JSON.stringify(sendersData, null, 2))
  }
} catch (e) {
  console.error('❌ Erro ao verificar senders:', e.message)
}

// Teste 3: Enviar email de teste
console.log('\n🔍 TESTE 3: Enviando email de recuperação de senha de teste...')
const linkTeste = 'http://localhost:3000/login/resetar?token=TOKEN-DE-TESTE-123'

const payload = {
  subject: "🧪 [DESIGN FINAL] Crie uma nova senha - INTEL LEAD",
  sender: { name: "Suporte INTEL LEAD", email: SENDER_EMAIL },
  to: [{ email: TEST_EMAIL, name: "Maycon Barnabé" }],
  htmlContent: `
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
        .logo-box { width: 44px; height: 44px; background-color: #22c55e; border-radius: 12px; display: inline-block; vertical-align: middle; margin-right: 12px; text-align: center; line-height: 44px; }
        .logo-text { font-size: 24px; font-weight: 800; color: #0f172a; letter-spacing: -0.03em; display: inline-block; vertical-align: middle; }
        .logo-accent { color: #22c55e; }
        h1 { color: #0f172a; font-weight: 700; font-size: 28px; margin: 0 0 16px; letter-spacing: -0.04em; }
        p { margin: 16px 0; color: #64748b; font-size: 15px; line-height: 1.6; }
        .button { background-color: #22c55e; color: #ffffff !important; padding: 18px 48px; border-radius: 50px; text-decoration: none; font-weight: 700; display: inline-block; margin: 32px 0; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; }
        .footer { padding-top: 40px; text-align: center; color: #94a3b8; font-size: 12px; }
        .direct-link { margin-top: 32px; padding-top: 32px; border-top: 1px solid #f1f5f9; word-break: break-all; color: #94a3b8; font-size: 12px; }
        .direct-link a { color: #22c55e; text-decoration: none; }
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
                  <h1>Crie uma nova senha</h1>
                  <p>Olá, <strong>Maycon</strong>!</p>
                  <p>Você solicitou uma nova senha para acessar o painel de controle da <strong>INTEL LEAD</strong>. Então é só clicar no botão abaixo e criar uma nova :)</p>
                  <div style="text-align: center;">
                    <a href="${linkTeste}" class="button">Criar Nova Senha</a>
                  </div>
                  <div class="direct-link">
                    Se preferir, copie e cole este link no seu navegador:<br />
                    <a href="${linkTeste}">${linkTeste}</a>
                  </div>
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

try {
  console.log('   → Chamando API REST da Brevo...')
  const sendRes = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: {
      'api-key': API_KEY,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  })
  
  const sendData = await sendRes.json()
  
  if (sendRes.ok) {
    console.log('✅ EMAIL ENVIADO COM SUCESSO!')
    console.log(`   → Message ID: ${sendData.messageId}`)
    console.log(`\n📬 Verifique a caixa de entrada de: ${TEST_EMAIL}`)
    console.log('   (e também a pasta de spam!)')
  } else {
    console.error(`❌ FALHA AO ENVIAR! Status HTTP: ${sendRes.status}`)
    console.error('   Resposta completa:', JSON.stringify(sendData, null, 2))
    
    // Diagnóstico específico por código de erro
    if (sendRes.status === 401) {
      console.log('\n💡 Erro 401: Chave API inválida ou expirada.')
      console.log('   → Gere uma nova em: app.brevo.com → SMTP & API → API Keys')
      console.log('   → Use chave do tipo "xkeysib-..." não "xsmtpsib-..."')
    } else if (sendRes.status === 400) {
      console.log('\n💡 Erro 400: Problema nos dados enviados.')
      if (sendData.code === 'unauthorized_sender') {
        console.log('   → O remetente não está autorizado. Adicione em: app.brevo.com → Senders & IP')
      }
    } else if (sendRes.status === 402) {
      console.log('\n💡 Erro 402: Limite de emails atingido ou conta bloqueada.')
    }
  }
} catch (e) {
  console.error('❌ Erro de rede ao enviar email:', e.message)
}

console.log('\n========== FIM DO DIAGNÓSTICO ==========\n')
