import { NextRequest, NextResponse } from 'next/server'

const ROTAS_PROTEGIDAS = ['/dashboard']
const ROTAS_AUTH = ['/login', '/cadastro']
const SESSION_COOKIE = 'zapfunil_session'

// Domínio(s) próprios da app — adicione aqui variantes (www, preview, etc.)
const APP_DOMAIN = process.env.NEXT_PUBLIC_APP_DOMAIN || 'localhost'

function isCustomDomain(host: string): boolean {
  // Remove porta para comparação
  const hostSemPorta = host.split(':')[0]
  return (
    hostSemPorta !== APP_DOMAIN &&
    hostSemPorta !== 'localhost' &&
    !hostSemPorta.endsWith('.vercel.app') &&
    !hostSemPorta.endsWith('.supabase.co')
  )
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const host = request.headers.get('host') || ''
  const sessaoCookie = request.cookies.get(SESSION_COOKIE)
  const estaAutenticado = !!sessaoCookie?.value

  // ────────────────────────────────────────────────────────────────
  // Domínio personalizado: roteamento multi-tenant
  // Se o host não é o domínio da app e a rota parece um slug de link
  // (não começa com / de rotas internas), reescreve para /api/redirect
  // ────────────────────────────────────────────────────────────────
  if (isCustomDomain(host)) {
    // Extrai o slug (primeira parte do path)
    const slug = pathname.split('/').filter(Boolean)[0]

    // Rotas internas não devem ser interceptadas
    const rotasInternas = ['api', '_next', 'favicon.ico', 'robots.txt', 'sitemap.xml']
    if (slug && !rotasInternas.includes(slug)) {
      const redirectUrl = new URL('/api/redirect', request.url)
      redirectUrl.searchParams.set('slug', slug)

      // Copia parâmetros adicionais (utm_source, etc.)
      request.nextUrl.searchParams.forEach((value, key) => {
        if (key !== 'slug') redirectUrl.searchParams.set(key, value)
      })

      const response = NextResponse.rewrite(redirectUrl)
      // Passa o host custom para o handler via header interno
      response.headers.set('x-custom-domain', host.split(':')[0])
      return response
    }
  }

  // Protege rotas do dashboard
  const rotaProtegida = ROTAS_PROTEGIDAS.some((r) => pathname.startsWith(r))
  if (rotaProtegida) {
    if (!estaAutenticado) {
      const url = new URL('/login', request.url)
      url.searchParams.set('redirect', pathname)
      return NextResponse.redirect(url)
    }

    // Se autenticado, verifica acesso Trial/PRO
    try {
      const decoded = Buffer.from(sessaoCookie.value, 'base64').toString('utf-8')
      const sessao = JSON.parse(decoded)
      
      const isPro = sessao.plano === 'pro'
      const trialExpiresAt = sessao.trial_expires_at
      const isTrialValido = trialExpiresAt ? new Date(trialExpiresAt) > new Date() : false
      
      const temAcesso = isPro || isTrialValido
      const isPaginaPlano = pathname === '/dashboard/plano' || pathname === '/dashboard/plano/checkout'

      // Se não tem acesso e tenta acessar algo que não seja a página de upgrade
      if (!temAcesso && !isPaginaPlano) {
        return NextResponse.redirect(new URL('/dashboard/plano', request.url))
      }
    } catch (e) {
      console.error('[Middleware] Erro ao validar trial:', e)
    }
  }

  // Redireciona usuário já autenticado das páginas de auth
  const rotaAuth = ROTAS_AUTH.some((r) => pathname.startsWith(r))
  if (rotaAuth && estaAutenticado) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    // Inclui todas as rotas exceto _next/static, _next/image, favicon e api
    '/((?!_next/static|_next/image|favicon.ico|api).*)',
  ],
}
