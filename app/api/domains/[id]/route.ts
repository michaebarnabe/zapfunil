import { NextRequest, NextResponse } from 'next/server'
import { obterSessao } from '@/lib/auth'
import { createServerSupabaseClient } from '@/lib/supabase'

// DELETE /api/domains/[id] — remove domínio do usuário
export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const sessao = await obterSessao()
    if (!sessao) {
      return NextResponse.json({ mensagem: 'Não autorizado' }, { status: 401 })
    }

    const { id } = await params
    const supabase = createServerSupabaseClient()

    // Verifica ownership
    const { data: dominio } = await supabase
      .from('domains')
      .select('id, user_id, cf_custom_hostname_id, domain')
      .eq('id', id)
      .single()

    if (!dominio) {
      return NextResponse.json({ mensagem: 'Domínio não encontrado' }, { status: 404 })
    }

    if (dominio.user_id !== sessao.userId) {
      return NextResponse.json({ mensagem: 'Acesso negado' }, { status: 403 })
    }

    // Remove da Vercel (se estiver na Vercel)
    const vercelToken = process.env.VERCEL_API_TOKEN
    const vercelProjectId = process.env.VERCEL_PROJECT_ID
    const vercelTeamId = process.env.VERCEL_TEAM_ID

    if (vercelToken && vercelProjectId && dominio.domain) {
      let url = `https://api.vercel.com/v9/projects/${vercelProjectId}/domains/${dominio.domain}`
      if (vercelTeamId) url += `?teamId=${vercelTeamId}`

      await fetch(url, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${vercelToken}`
        }
      }).catch(err => console.error('[DELETE Vercel API]', err))
    }

    // Código legado: se tiver cf_custom_hostname_id, tenta deletar na Cloudflare para limpeza
    if (dominio.cf_custom_hostname_id) {
      const cfToken = process.env.CLOUDFLARE_API_TOKEN
      const cfZoneId = process.env.CLOUDFLARE_ZONE_ID

      if (cfToken && cfZoneId) {
        await fetch(`https://api.cloudflare.com/client/v4/zones/${cfZoneId}/custom_hostnames/${dominio.cf_custom_hostname_id}`, {
          method: 'DELETE',
          headers: {
            'Authorization': `Bearer ${cfToken}`,
            'Content-Type': 'application/json'
          }
        }).catch(err => console.error('[DELETE Cloudflare]', err))
      }
    }

    const { error } = await supabase.from('domains').delete().eq('id', id)

    if (error) throw error

    return NextResponse.json({ mensagem: 'Domínio removido com sucesso' })
  } catch (error) {
    console.error('[DELETE /api/domains/[id]]', error)
    return NextResponse.json({ mensagem: 'Erro interno' }, { status: 500 })
  }
}
