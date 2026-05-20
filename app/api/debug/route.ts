import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const host = searchParams.get('host') || request.headers.get('x-intellead-host') || request.headers.get('host') || ''
    const slug = searchParams.get('slug') || ''
    
    const isMainDomain = host.includes('localhost') || host.includes('intellead.com.br') || host.includes('vercel.app')
    
    let dbStatus = 'OK'
    let errors: any[] = []
    let dominioId: string | null = null
    let domainRecord = null
    let linkRecord = null

    // Usa o cliente admin (service role) para bypassar o RLS
    const supabase = createServerSupabaseClient()

    // 1. Testa a busca pelo domínio (se não for domínio principal)
    if (!isMainDomain && host) {
      const { data, error } = await supabase
        .from('domains')
        .select('*')
        .eq('domain', host.toLowerCase())
        .single()
        
      if (error) {
        errors.push({ step: 'Busca de Domínio', error })
      } else if (data) {
        domainRecord = data
        dominioId = data.id
      } else {
        errors.push({ step: 'Busca de Domínio', error: 'Domínio não encontrado no banco de dados' })
      }
    }

    // 2. Testa a busca pelo link (com ou sem dominio_id)
    if (slug) {
      let query = supabase
        .from('links')
        .select('*, usuarios(plano, trial_expires_at, pro_expires_at)')
        .ilike('slug', slug)
        .eq('ativo', true) as any
        
      if (dominioId) {
        query = query.eq('dominio_id', dominioId)
      }

      const { data, error } = await query.single() as any
      
      if (error) {
        errors.push({ step: 'Busca de Link', error })
        // Busca TODOS os links com esse slug para diagnóstico
        const { data: todosLinks } = await supabase
          .from('links')
          .select('id, slug, ativo, dominio_id')
          .ilike('slug', slug) as any
        errors.push({ 
          step: 'Diagnóstico: todos os links com este slug', 
          links_encontrados: todosLinks || [],
          dominioId_que_busquei: dominioId
        })
      } else {
        linkRecord = data
      }
    }

    // 3. Lista todos os slugs do banco para diagnóstico
    const { data: todosOsLinks } = await supabase
      .from('links')
      .select('id, slug, ativo, dominio_id')
      .limit(50) as any
    const { error: checkColumnError } = await supabase.from('links').select('dominio_id').limit(1)
    if (checkColumnError) {
       errors.push({ step: 'Checagem de Schema', error: 'A coluna dominio_id NÃO EXISTE na tabela links. Você rodou a migração SQL?' })
       dbStatus = 'MIGRATE_REQUIRED'
    }

    return NextResponse.json({
      status: errors.length > 0 ? 'ERROR' : 'SUCCESS',
      dbStatus,
      request: { host, slug, isMainDomain },
      domainRecord,
      linkRecord,
      todos_links_no_banco: todosOsLinks || [],
      errors
    })
    
  } catch (err: any) {
    return NextResponse.json({ error: 'Erro crítico interno', details: err.message }, { status: 500 })
  }
}
