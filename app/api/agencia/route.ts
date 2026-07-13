import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { obterSessao } from '@/lib/auth'
import { createHash } from 'crypto'

function hashSenha(senha: string): string {
  return createHash('sha256').update(senha + process.env.JWT_SECRET).digest('hex')
}

export async function GET() {
  try {
    const sessao = await obterSessao()
    if (!sessao || !sessao.agencia_id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const supabase = createServerSupabaseClient()
    const { data, error } = await supabase
      .from('agencias')
      .select('nome_fantasia, slug_dominio, cor_primaria, logo_url, site_url, documento_responsavel')
      .eq('id', sessao.agencia_id)
      .single()

    const { data: usuario } = await supabase
      .from('usuarios')
      .select('email')
      .eq('id', sessao.userId)
      .single()

    return NextResponse.json({ 
      agencia: data,
      usuario: usuario
    })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function PUT(req: Request) {
  try {
    const sessao = await obterSessao()
    if (!sessao || !sessao.agencia_id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await req.json()
    const supabase = createServerSupabaseClient()

    // Validação básica do slug
    if (body.slug_dominio) {
      const slugLimpo = body.slug_dominio.toLowerCase().trim()
      // Verifica se outro domínio já usa
      const { data: existente } = await supabase
        .from('agencias')
        .select('id')
        .eq('slug_dominio', slugLimpo)
        .neq('id', sessao.agencia_id)
        .maybeSingle()

      if (existente) {
        return NextResponse.json({ error: 'Este domínio já está em uso por outra agência' }, { status: 409 })
      }
    }
    
    const { data, error } = await supabase
      .from('agencias')
      .update({
        nome_fantasia: body.nome_fantasia,
        slug_dominio: body.slug_dominio ? body.slug_dominio.toLowerCase().trim() : null,
        cor_primaria: body.cor_primaria || '#25D366',
        logo_url: body.logo_url || null,
        site_url: body.site_url || null,
        documento_responsavel: body.documento_responsavel || null,
      })
      .eq('id', sessao.agencia_id)
      .select()
      .single()

    if (error) throw error

    if (body.nova_senha) {
      const { error: userError } = await supabase
        .from('usuarios')
        .update({ senha_hash: hashSenha(body.nova_senha) })
        .eq('id', sessao.userId)
      
      if (userError) throw userError
    }

    return NextResponse.json({ agencia: data })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
