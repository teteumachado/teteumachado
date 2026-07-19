import createMiddleware from 'next-intl/middleware'
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { routing, type Locale } from './i18n/routing'

const handleI18nRouting = createMiddleware(routing)

function getLocaleAndPath(pathname: string) {
  const segments = pathname.split('/').filter(Boolean)
  const firstSegment = segments[0]
  if (routing.locales.includes(firstSegment as Locale)) {
    return {
      locale: firstSegment,
      path: '/' + segments.slice(1).join('/') || '/',
    }
  }
  return { locale: routing.defaultLocale, path: pathname }
}

export default async function proxy(request: NextRequest) {
  const response = handleI18nRouting(request)

  const { pathname } = request.nextUrl
  const { locale, path } = getLocaleAndPath(pathname)
  const sessionCookie = request.cookies.get('better-auth.session_token')?.value

  const isDashboard = path.startsWith('/dashboard')
  const isLogin = path === '/login'

  const loginPath =
    locale === routing.defaultLocale ? '/login' : `/${locale}/login`
  const dashboardPath =
    locale === routing.defaultLocale ? '/dashboard' : `/${locale}/dashboard`

  if (isDashboard && !sessionCookie) {
    return NextResponse.redirect(new URL(loginPath, request.url))
  }

  if (isLogin && sessionCookie) {
    return NextResponse.redirect(new URL(dashboardPath, request.url))
  }

  return response
}

export const config = {
  matcher: ['/((?!api|trpc|_next|_vercel|.*\\..*).*)'],
}
