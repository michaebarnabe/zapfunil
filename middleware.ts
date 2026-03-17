import { NextRequest, NextResponse } from 'next/server'

const ROTAS_PROTEGIDAS = ['/dashboard']
const ROTAS_AUTH = ['/login', '/cadastro']
const SESSION_COOKIE = 'zapfunil_session'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const sessaoCookie = request.cookies.get(SESSION_COOKIE)
  const estaAutenticado = !!sessaoCookie?.value

  // Protege rotas do dashboard
  const rotaProtegida = ROTAS_PROTEGIDAS.some((r) => pathname.startsWith(r))
  if (rotaProtegida && !estaAutenticado) {
    const url = new URL('/login', request.url)
    url.searchParams.set('redirect', pathname)
    return NextResponse.redirect(url)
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
