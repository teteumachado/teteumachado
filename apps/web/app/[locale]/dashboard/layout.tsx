import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { getLocale } from 'next-intl/server'
import { getSession } from '@/lib/session'
import { DashboardBreadcrumbWrapper } from '@/components/dashboard/breadcrumb-wrapper'
import { BreadcrumbProvider } from '@/components/dashboard/breadcrumb-context'
import { Navbar } from '@/components/dashboard/navbar'

const DashboardLayout = async ({ children }: { children: React.ReactNode }) => {
  const cookieStore = await cookies()
  const session = await getSession(cookieStore.toString())

  if (!session) {
    const locale = await getLocale()
    const loginPath = locale === 'pt' ? '/login' : `/${locale}/login`
    redirect(loginPath)
  }

  return (
    <BreadcrumbProvider>
      <div className="flex min-h-screen flex-col">
        <Navbar />
        <DashboardBreadcrumbWrapper />
        <main className="flex-1 p-4 lg:p-6">{children}</main>
      </div>
    </BreadcrumbProvider>
  )
}

export default DashboardLayout
