import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { obterSessao } from '@/lib/auth'
import { z } from 'zod'
import { addDomainToVercel } from '@/lib/vercel'

const schema = z.object({
  nome: z.string().min(1, 'Nome do cliente é obrigatório'),
  email: z.string().email('E-mail inválido').optional().or(z.literal('')),
  slug_dominio: z.string().optional().or(z.literal(''))
})

export async function GET() {
  try {
    const sessao = await obterSessao()
    if (!sessao || !sessao.agencia_id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const supabase = createServerSupabaseClient()
    const { data, error } = await supabase
      .from('clientes')
      .select('*')
      .eq('agencia_id', sessao.agencia_id)
      .order('data_criacao', { ascending: false })

    if (error) throw error

    return NextResponse.json({ clientes: data })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

export async function POST(req: Request) {
  try {
    const sessao = await obterSessao()
    if (!sessao || !sessao.agencia_id) {
      return NextResponse.json({ error: 'Não autorizado' }, { status: 401 })
    }

    const body = await req.json()
    const result = schema.safeParse(body)

    if (!result.success) {
      return NextResponse.json({ error: result.error.errors[0].message }, { status: 400 })
    }

    const supabase = createServerSupabaseClient()

    // 1. Obter os limites do plano da agência
    const { data: agenciaInfo, error: agenciaError } = await supabase
      .from('agencias')
      .select('plano_id, planos(limite_clientes)')
      .eq('id', sessao.agencia_id)
      .single()

    if (agenciaError) throw agenciaError

    const limiteClientes = (agenciaInfo.planos as any)?.limite_clientes || 0

    // 2. Contar clientes atuais (Se limite for 0 consideramos ilimitado ou 0 mesmo? Geralmente ilimitado = -1 ou 0).
    // Vamos assumir que 0 = ilimitado para esse exemplo, ou um número fixo.
    // O plano no DB tem DEFAULT 0, vamos tratar > 0 como restrito
    if (limiteClientes > 0) {
      const { count, error: countError } = await supabase
        .from('clientes')
        .select('*', { count: 'exact', head: true })
        .eq('agencia_id', sessao.agencia_id)

      if (countError) throw countError

      if (count !== null && count >= limiteClientes) {
        return NextResponse.json(
          { error: `Limite do plano atingido. Seu plano permite até ${limiteClientes} clientes.` },
          { status: 403 }
        )
      }
    }

    // 3. Criar o cliente
    const { data: novoCliente, error: insertError } = await supabase
      .from('clientes')
      .insert({
        agencia_id: sessao.agencia_id,
        nome: result.data.nome,
        email: result.data.email || null,
        slug_dominio: result.data.slug_dominio ? result.data.slug_dominio.toLowerCase().trim() : null,
        status: 'ativo'
      })
      .select()
      .single()

    if (insertError) throw insertError

    // 4. Criar a chave do relatório automaticamente para este cliente
    await supabase.from('relatorios').insert({
      cliente_id: novoCliente.id,
      is_active: true
    })

    return NextResponse.json({ cliente: novoCliente })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
