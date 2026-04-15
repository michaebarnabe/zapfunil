import { NextRequest, NextResponse } from 'next/server'
import { getCurrentDateBRT } from '@/lib/auth'

const ROTAS_PROTEGIDAS = ['/dashboard', '/gestao']
const ROTAS_AUTH = ['/login', '/cadastro']
const SESSION_COOKIE = 'intellead_session'

const RESERVED_PATHS = ['dashboard', 'gestao', 'login', 'cadastro', 'api', '_next', 'static', 'favicon.ico', 'robots.txt', 'sitemap.xml', 'perfil']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const sessaoCookie = request.cookies.get(SESSION_COOKIE)
  const estaAutenticado = !!sessaoCookie?.value

  // Extrai o slug (primeira parte do path)
  const segments = pathname.split('/').filter(Boolean)
  const firstSegment = segments[0]
  const isInternalPath = RESERVED_PATHS.includes(firstSegment)

  // ────────────────────────────────────────────────────────────────
  // Lógica de Redirecionamento de Links
  // Se não é uma rota interna e tem um slug, processa como link
  // ────────────────────────────────────────────────────────────────
  if (!isInternalPath && firstSegment && segments.length === 1) {
    const redirectUrl = new URL('/api/redirect', request.url)
    redirectUrl.searchParams.set('slug', firstSegment)

    // Copia parâmetros adicionais (utm_source, etc.)
    request.nextUrl.searchParams.forEach((value, key) => {
      if (key !== 'slug') redirectUrl.searchParams.set(key, value)
    })

    return NextResponse.rewrite(redirectUrl)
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

      // Proteção de Rota de Gestão (Apenas Admins)
      if (pathname.startsWith('/gestao') && sessao.role !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard', request.url))
      }

      const isPro = sessao.plano === 'pro'
      const trialExpiresAt = sessao.trial_expires_at
      const isTrialValido = trialExpiresAt ? new Date(trialExpiresAt) > getCurrentDateBRT() : false

      const temAcesso = isPro || isTrialValido
      const isPaginaPlano = pathname === '/dashboard/plano' || pathname === '/dashboard/plano/checkout'

      // Se não tem acesso e tenta acessar algo que não seja a página de upgrade ou a própria dashboard
      if (!temAcesso && !isPaginaPlano && !pathname.startsWith('/gestao') && pathname !== '/dashboard') {
        return NextResponse.redirect(new URL('/dashboard', request.url))
      }
    } catch (e) {
      console.error('[Middleware] Erro ao validar sessão:', e)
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
    '/((?!_next/static|_next/image|favicon.ico|api).*)',
  ],
}
