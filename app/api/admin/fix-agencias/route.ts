import { NextResponse } from 'next/server'
import { createServerSupabaseClient } from '@/lib/supabase'
import { randomInt } from 'crypto'

export const dynamic = 'force-dynamic'

export async function GET() {
  const supabase = createServerSupabaseClient()
  
  const { data: usuarios, error } = await supabase
    .from('usuarios')
    .select('id, nome')
    .is('agencia_id', null)
    
  if (error || !usuarios) {
    return NextResponse.json({ error })
  }
  
  const fixed = []
  
  for (const usuario of usuarios) {
    const slug = usuario.nome.toLowerCase().replace(/[^a-z0-9]/g, '-') + '-' + randomInt(1000)
    
    // Criar agência
    const { data: agencia, error: errAgencia } = await supabase
      .from('agencias')
      .insert({
        nome_fantasia: `Agência de ${usuario.nome}`,
        slug_dominio: slug,
        cor_primaria: '#25D366'
      })
      .select('id')
      .single()
      
    if (!errAgencia && agencia) {
      await supabase
        .from('usuarios')
        .update({ agencia_id: agencia.id })
        .eq('id', usuario.id)
      fixed.push(usuario.nome)
    }
  }
  
  return NextResponse.json({ fixed })
}
