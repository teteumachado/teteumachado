'use client'

import Link from 'next/link'
import { usePathname } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@workspace/ui/components/breadcrumb'
import { useBreadcrumbContext } from './breadcrumb-context'

const navMap = {
  dashboard: { href: '/dashboard' },
  projects: { href: '/dashboard/projects' },
  blog: { href: '/dashboard/blog' },
  contacts: { href: '/dashboard/contacts' },
  settings: { href: '/dashboard/settings' },
} as const

const settingsChildren: Record<string, string> = {
  profile: 'profile',
  team: 'team',
}

export function DashboardBreadcrumbs() {
  const pathname = usePathname()
  const t = useTranslations('dashboard.nav')
  const tSettings = useTranslations('settings.sidebar')
  const { dynamicLabels } = useBreadcrumbContext()

  const segments = pathname.split('/').filter(Boolean)

  if (segments.length === 1) {
    return null
  }

  return (
    <Breadcrumb>
      <BreadcrumbList>
        {segments.flatMap((segment, index) => {
          const isLast = index === segments.length - 1
          const navEntry = navMap[segment as keyof typeof navMap]
          const label = dynamicLabels[segment]
            ? dynamicLabels[segment]
            : navEntry
              ? t(segment as keyof typeof navMap)
              : settingsChildren[segment]
                ? tSettings(settingsChildren[segment] as 'profile')
                : segment

          const items: React.ReactNode[] = []

          if (index > 0) {
            items.push(<BreadcrumbSeparator key={`sep-${segment}`} />)
          }

          if (isLast && segment === 'settings') {
            const href = '/' + segments.slice(0, index + 1).join('/')
            items.push(
              <BreadcrumbItem key={segment}>
                <BreadcrumbLink render={<Link href={href} />}>
                  {label}
                </BreadcrumbLink>
              </BreadcrumbItem>
            )
            items.push(<BreadcrumbSeparator key="sep-profile" />)
            items.push(
              <BreadcrumbItem key="profile">
                <BreadcrumbPage>{tSettings('profile')}</BreadcrumbPage>
              </BreadcrumbItem>
            )
          } else if (isLast) {
            items.push(
              <BreadcrumbItem key={segment}>
                <BreadcrumbPage>{label}</BreadcrumbPage>
              </BreadcrumbItem>
            )
          } else {
            const href = '/' + segments.slice(0, index + 1).join('/')
            items.push(
              <BreadcrumbItem key={segment}>
                <BreadcrumbLink render={<Link href={href} />}>
                  {label}
                </BreadcrumbLink>
              </BreadcrumbItem>
            )
          }

          return items
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}
