import { NextRequest, NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { criarSessao, getTrialExpirationDate } from '@/lib/auth'
import { schemaCadastro } from '@/lib/validations'
import { createHash } from 'crypto'
import { addDomainToVercel } from '@/lib/vercel'

function hashSenha(senha: string): string {
  return createHash('sha256').update(senha + process.env.JWT_SECRET).digest('hex')
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Valida input
    const resultado = schemaCadastro.safeParse(body)
    if (!resultado.success) {
      return NextResponse.json(
        { mensagem: 'Dados inválidos', erros: resultado.error.errors },
        { status: 400 }
      )
    }

    const { nome, email, senha, nomeAgencia, siteUrl, documentoResponsavel } = resultado.data
    const supabase = createServerSupabaseClient()

    // Verifica se email já existe
    const { data: existente } = await supabase
      .from('usuarios')
      .select('id')
      .eq('email', email.toLowerCase())
      .single()

    if (existente) {
      return NextResponse.json(
        { mensagem: 'Este e-mail já está cadastrado' },
        { status: 409 }
      )
    }

    // Verifica se e-mail está na whitelist para PRO automático
    const { data: whitelistEntry } = await (supabase
      .from('whitelist_pro' as any)
      .select('id')
      .eq('email', email.toLowerCase())
      .single() as any)

    const isWhitelist = !!whitelistEntry
    const trialExpiresAt = isWhitelist ? null : getTrialExpirationDate()
    const proExpiresAt = isWhitelist ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() : null
    const planoInicial = isWhitelist ? 'pro' : 'free'

    // Cria usuário
    const { data: novoUsuario, error } = await supabase
      .from('usuarios')
      .insert({
        nome: nome.trim(),
        email: email.toLowerCase(),
        senha_hash: hashSenha(senha),
        plano: planoInicial,
        trial_expires_at: trialExpiresAt,
        plano_expiracao: proExpiresAt,
        assinatura_data: isWhitelist ? new Date().toISOString() : null
      })
      .select()
      .single()

    if (error || !novoUsuario) {
      console.error('[POST /api/auth/cadastro] Erro ao criar usuário:', error)
      return NextResponse.json(
        { mensagem: 'Erro ao criar conta. Tente novamente.' },
        { status: 500 }
      )
    }

    // Cria agência
    let urlSlug = nomeAgencia.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + Math.floor(Math.random() * 1000)
    if (siteUrl) {
      try {
        const hostname = new URL(siteUrl).hostname
        urlSlug = hostname.replace(/^www\./, '')
      } catch {}
    }

    const { data: novaAgencia, error: errAgencia } = await supabase
      .from('agencias')
      .insert({
        nome_fantasia: nomeAgencia.trim(),
        slug_dominio: urlSlug,
        site_url: siteUrl || null,
        documento_responsavel: documentoResponsavel,
        plano_id: null // Pode ser associado depois ou via trigger
      })
      .select()
      .single()

    if (errAgencia || !novaAgencia) {
      console.error('[POST /api/auth/cadastro] Erro ao criar agência:', errAgencia)
      // Rollback da criação do usuário
      await supabase.from('usuarios').delete().eq('id', novoUsuario.id)
      
      let msg = 'Erro ao criar agência.'
      if (errAgencia?.code === '23505') {
        msg = 'Este site/domínio já está cadastrado em outra agência.'
      }
      return NextResponse.json(
        { mensagem: msg },
        { status: 400 }
      )
    } else {
      // Atualiza usuário com agencia_id
      await supabase
        .from('usuarios')
        .update({ agencia_id: novaAgencia.id })
        .eq('id', novoUsuario.id)
    }

    // Cria sessão automaticamente com trial e agencia_id
    await criarSessao({
      userId: novoUsuario.id,
      email: novoUsuario.email,
      nome: novoUsuario.nome,
      plano: novoUsuario.plano,
      role: (novoUsuario as any).role || 'user',
      telefone: (novoUsuario as any).telefone || null,
      trial_expires_at: novoUsuario.trial_expires_at,
      agencia_id: novaAgencia?.id || null,
    })

    // Registra o domínio na Vercel (se for um domínio customizado)
    if (urlSlug) {
      addDomainToVercel(urlSlug).catch(e => console.error('[Vercel API] Erro em background:', e))
    }

    // --- NOTIFICAÇÕES (Fire-and-forget) ---
    import('@/lib/notifications').then(n => {
      n.enviarEmailBoasVindas(novoUsuario.email, novoUsuario.nome);
      n.enviarSMSAdminNovoCadastro(novoUsuario.nome, novoUsuario.email, novoUsuario.plano);
      n.enviarEmailAdminNovoCadastro(novoUsuario.nome, novoUsuario.email);
    }).catch(e => console.error('[NOTIFICACOES] Erro ao disparar:', e));

    return NextResponse.json(
      {
        mensagem: 'Conta criada com sucesso',
        usuario: { id: novoUsuario.id, nome: novoUsuario.nome, email: novoUsuario.email },
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('[POST /api/auth/cadastro]', error)
    return NextResponse.json(
      { mensagem: 'Erro interno do servidor' },
      { status: 500 }
    )
  }
}
