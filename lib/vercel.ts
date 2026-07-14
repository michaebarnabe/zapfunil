export async function addDomainToVercel(domain: string) {
  const vercelToken = process.env.VERCEL_API_TOKEN
  const vercelProjectId = process.env.VERCEL_PROJECT_ID
  const vercelTeamId = process.env.VERCEL_TEAM_ID

  if (!vercelToken || !vercelProjectId) {
    console.warn('[Vercel API] Token ou Project ID não configurados. O domínio não será registrado na Vercel.')
    return { success: false, error: 'Configuração da Vercel ausente.' }
  }

  // Verifica se é um subdomínio básico (sem ponto)
  // Domínios customizados SEMPRE têm ao menos um ponto (ex: site.com)
  if (!domain.includes('.')) {
    return { success: true, message: 'É apenas um slug, não requer registro na Vercel.' }
  }

  // Ignora se for o próprio domínio do sistema (evita conflitos no projeto)
  const appDomain = process.env.NEXT_PUBLIC_APP_URL?.replace(/^https?:\/\//, '').replace(/\/$/, '') || 'intellead.com.br'
  if (domain.endsWith(appDomain)) {
    return { success: true, message: 'É um subdomínio do sistema, gerido por wildcard.' }
  }

  try {
    let url = `https://api.vercel.com/v10/projects/${vercelProjectId}/domains`
    if (vercelTeamId) {
      url += `?teamId=${vercelTeamId}`
    }

    // Registra o domínio principal
    const res = await fetch(url, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${vercelToken}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ name: domain })
    })

    const data = await res.json()

    if (!res.ok) {
      console.error('[Vercel API] Erro ao registrar domínio:', data.error)
      return { success: false, error: data.error?.message || 'Erro ao registrar domínio na Vercel' }
    }

    // Registra o domínio wildcard (*.dominio) para suportar os clientes da agência
    const wildcardDomain = `*.${domain}`
    try {
      await fetch(url, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${vercelToken}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: wildcardDomain })
      })
    } catch (e) {
      console.error('[Vercel API] Erro não crítico ao registrar wildcard:', e)
    }

    // Retorna os dados para, caso necessário, salvar os desafios TXT
    return { success: true, data }
  } catch (error: any) {
    console.error('[Vercel API] Exceção ao registrar domínio:', error)
    return { success: false, error: error.message }
  }
}
