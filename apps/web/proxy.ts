import createMiddleware from 'next-intl/middleware'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { routing, type Locale } from './i18n/routing'
import { getSession } from './lib/session'

const handleI18nRouting = createMiddleware(routing)

function getLocaleAndPath(pathname: string) {
  const segments = pathname.split('/').filter(Boolean)
  const firstSegment = segments[0]
  if (firstSegment && routing.locales.includes(firstSegment as Locale)) {
    return {
      locale: firstSegment,
      path: '/' + segments.slice(1).join('/') || '/',
    }
  }
  return { locale: routing.defaultLocale, path: pathname }
}

function getLoginPath(locale: string) {
  return locale === routing.defaultLocale ? '/login' : `/${locale}/login`
}

function getDashboardPath(locale: string) {
  return locale === routing.defaultLocale
    ? '/dashboard'
    : `/${locale}/dashboard`
}

function clearAuthCookies(response: NextResponse) {
  response.cookies.set('__Secure-better-auth.session_token', '', {
    maxAge: 0,
    path: '/',
  })
  response.cookies.set('__Secure-better-auth.session_data', '', {
    maxAge: 0,
    path: '/',
  })
  response.cookies.set('better-auth.session_token', '', {
    maxAge: 0,
    path: '/',
  })
  response.cookies.set('better-auth.session_data', '', { maxAge: 0, path: '/' })
}

export default async function proxy(request: NextRequest) {
  const response = handleI18nRouting(request)

  const { pathname } = request.nextUrl
  const { locale, path } = getLocaleAndPath(pathname)
  const cookieHeader = request.headers.get('cookie') ?? ''
  const sessionCookie =
    request.cookies.get('__Secure-better-auth.session_token')?.value ??
    request.cookies.get('better-auth.session_token')?.value

  const isDashboard = path.startsWith('/dashboard')
  const isLogin = path === '/login'

  const loginPath = getLoginPath(locale)
  const dashboardPath = getDashboardPath(locale)

  if (isDashboard) {
    if (!sessionCookie) {
      return NextResponse.redirect(new URL(loginPath, request.url))
    }

    const session = await getSession(cookieHeader)
    if (!session) {
      const redirectResponse = NextResponse.redirect(
        new URL(loginPath, request.url)
      )
      clearAuthCookies(redirectResponse)
      return redirectResponse
    }
  }

  if (isLogin && sessionCookie) {
    const session = await getSession(cookieHeader)
    if (session) {
      return NextResponse.redirect(new URL(dashboardPath, request.url))
    }
  }

  return response
}

export const config = {
  matcher: ['/((?!api|trpc|_next|_vercel|.*\\..*).*)'],
}
