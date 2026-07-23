'use client'

import { usePathname } from '@/i18n/navigation'
import { DashboardBreadcrumbs } from './breadcrumbs'

export function DashboardBreadcrumbWrapper() {
  const pathname = usePathname()
  const segments = pathname.split('/').filter(Boolean)

  // Dashboard home has only the locale and "dashboard" segments
  if (segments.length <= 1) {
    return null
  }

  return (
    <div className="border-b px-4 py-2 lg:px-6">
      <DashboardBreadcrumbs />
    </div>
  )
}
