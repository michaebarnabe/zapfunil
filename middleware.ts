import { NextRequest, NextResponse } from 'next/server'

const ROTAS_PROTEGIDAS = ['/dashboard', '/gestao']
const ROTAS_AUTH = ['/login', '/cadastro']
const SESSION_COOKIE = 'intellead_session'

// Todos os domínios que pertencem à plataforma (vão servir a aplicação Next.js)
const APP_DOMAINS = (process.env.NEXT_PUBLIC_APP_DOMAINS || 'intellead.com.br,zapfunil.online').split(',').map(d => d.trim().toLowerCase())

// Domínio PRINCIPAL da plataforma (onde fica o painel, login, etc.)
const PRIMARY_DOMAIN = (process.env.NEXT_PUBLIC_PRIMARY_DOMAIN || 'intellead.com.br').toLowerCase()

const RESERVED_PATHS = ['dashboard', 'gestao', 'login', 'cadastro', 'api', '_next', 'static', 'favicon.ico', 'robots.txt', 'sitemap.xml', 'perfil']

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const host = request.headers.get('host') || ''
  const sessaoCookie = request.cookies.get(SESSION_COOKIE)
  const estaAutenticado = !!sessaoCookie?.value

  // Normaliza o host: remove porta e prefixo www.
  const hostSemPorta = host.split(':')[0].toLowerCase().replace(/^www\./, '')

  // Verifica se o host atual está na lista de domínios oficiais ou é vercel/localhost
  const isMainDomain = APP_DOMAINS.includes(hostSemPorta) || hostSemPorta === 'localhost' || hostSemPorta.endsWith('.vercel.app')
  const mainDomain = isMainDomain ? hostSemPorta : APP_DOMAINS[0]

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

    const response = NextResponse.rewrite(redirectUrl)

    // Sempre passa o host real para a API de redirect poder identificar
    // qual domínio está sendo usado (principal, sistema ou customizado)
    response.headers.set('x-custom-domain', hostSemPorta)

    return response
  }

  // Se não for o domínio PRIMÁRIO tentando acessar rotas do app (login/dashboard),
  // redireciona para o domínio primário. Isso permite zapfunil.online ser usado apenas para links.
  const isPrimaryDomain = hostSemPorta === PRIMARY_DOMAIN || hostSemPorta === 'localhost' || hostSemPorta.endsWith('.vercel.app')
  if (!isPrimaryDomain && isInternalPath && firstSegment !== 'api') {
    return NextResponse.redirect(new URL(pathname, `https://${PRIMARY_DOMAIN}`))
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
      const isTrialValido = trialExpiresAt ? new Date(trialExpiresAt) > new Date() : false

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

  // Debug (opcional, remova se não quiser poluir logs)
  // console.log(`[Middleware] Host: ${hostSemPorta}, Path: ${pathname}, Main: ${isMainDomain}`)

  return NextResponse.next()
}

export const config = {
  matcher: [
    // Inclui todas as rotas exceto _next/static, _next/image, favicon e api
    '/((?!_next/static|_next/image|favicon.ico|api).*)',
  ],
}
