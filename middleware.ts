import { NextRequest, NextResponse } from 'next/server'
import { getCurrentDateBRT, desestruturarSessao } from '@/lib/auth'

const ROTAS_PROTEGIDAS = ['/dashboard', '/gestao']
const ROTAS_AUTH = ['/login', '/cadastro']
const SESSION_COOKIE = 'intellead_session'
const VISITOR_COOKIE = 'intellead_v_id'

const RESERVED_PATHS = ['dashboard', 'gestao', 'login', 'cadastro', 'api', '_next', 'static', 'favicon.ico', 'robots.txt', 'sitemap.xml', 'perfil', 'blog', 'llms.txt']

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const sessaoCookie = request.cookies.get(SESSION_COOKIE)
  
  let sessao = null
  if (sessaoCookie?.value) {
    sessao = await desestruturarSessao(sessaoCookie.value)
  }
  const estaAutenticado = !!sessao

  // 1. Identificação do Visitante (Anônimo)
  let visitorId = request.cookies.get(VISITOR_COOKIE)?.value
  let isNewVisitor = false

  if (!visitorId) {
    visitorId = crypto.randomUUID()
    isNewVisitor = true
  }

  // Extrai o slug (primeira parte do path)
  const segments = pathname.split('/').filter(Boolean)
  const firstSegment = segments[0]
  const isInternalPath = RESERVED_PATHS.includes(firstSegment)

  // ────────────────────────────────────────────────────────────────
  // Lógica de Redirecionamento de Links
  // ────────────────────────────────────────────────────────────────
  if (!isInternalPath && firstSegment && segments.length === 1) {
    const redirectUrl = new URL('/api/redirect', request.url)
    redirectUrl.searchParams.set('slug', firstSegment)
    redirectUrl.searchParams.set('v_id', visitorId)

    const host = request.headers.get('x-intellead-host') || request.headers.get('host') || ''
    redirectUrl.searchParams.set('host', host)

    request.nextUrl.searchParams.forEach((value, key) => {
      if (key !== 'slug' && key !== 'v_id' && key !== 'host') redirectUrl.searchParams.set(key, value)
    })

    const response = NextResponse.rewrite(redirectUrl)
    if (isNewVisitor) {
      response.cookies.set(VISITOR_COOKIE, visitorId, { maxAge: 60 * 60 * 24 * 365, path: '/' })
    }
    return response
  }

  // ────────────────────────────────────────────────────────────────
  // Proteção de Rotas e Persistência de Visitor ID
  // ────────────────────────────────────────────────────────────────
  
  // Injetar o Hostname nos headers da requisição para ser lido no Server Component
  const host = request.headers.get('x-intellead-host') || request.headers.get('host') || ''
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-intellead-host', host)

  let response = NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  })

  const rotaProtegida = ROTAS_PROTEGIDAS.some((r) => pathname.startsWith(r))
  if (rotaProtegida) {
    if (!estaAutenticado || !sessao) {
      const url = new URL('/login', request.url)
      url.searchParams.set('redirect', pathname)
      return NextResponse.redirect(url)
    }

    try {
      if (pathname.startsWith('/gestao') && sessao.role !== 'admin') {
        return NextResponse.redirect(new URL('/dashboard', request.url))
      }

      const isPro = sessao.plano === 'pro'
      const trialExpiresAt = sessao.trial_expires_at
      const isTrialValido = trialExpiresAt ? new Date(trialExpiresAt) > getCurrentDateBRT() : false
      const temAcesso = isPro || isTrialValido
      const isPaginaPlano = pathname === '/dashboard/plano' || pathname === '/dashboard/plano/checkout'

      // Se o trial expirou e não tem plano ativo, força para a página de pagamento
      if (!temAcesso && !isPaginaPlano && !pathname.startsWith('/gestao')) {
        return NextResponse.redirect(new URL('/dashboard/plano', request.url))
      }
    } catch (e) {
      console.error('[Middleware] Erro ao validar sessão:', e)
    }
  }

  const rotaAuth = ROTAS_AUTH.some((r) => pathname.startsWith(r))
  if (rotaAuth && estaAutenticado) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  // Garante que o Visitor ID seja salvo mesmo em navegações normais
  if (isNewVisitor) {
    response.cookies.set(VISITOR_COOKIE, visitorId, { maxAge: 60 * 60 * 24 * 365, path: '/' })
  }

  return response
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     */
    '/((?!api|_next/static|_next/image|favicon.ico).*)',
  ],
}
