'use client'

import * as React from 'react'
import Link from 'next/link'
import { usePathname } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { IconUser, IconUsers } from '@tabler/icons-react'

import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@workspace/ui/components/sidebar'

export function SettingsSidebar({
  ...props
}: React.ComponentProps<typeof Sidebar>) {
  const t = useTranslations('settings.sidebar')
  const pathname = usePathname()

  const items = [
    {
      title: t('profile'),
      url: '/dashboard/settings',
      icon: <IconUser className="size-4" />,
    },
    {
      title: t('team'),
      url: '/dashboard/settings/team',
      icon: <IconUsers className="size-4" />,
    },
  ]

  return (
    <Sidebar collapsible="none" {...props}>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu>
              {items.map((item) => {
                const isActive = pathname === item.url
                return (
                  <SidebarMenuItem key={item.title}>
                    <Link href={item.url}>
                      <SidebarMenuButton
                        tooltip={item.title}
                        isActive={isActive}
                      >
                        {item.icon}
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </Link>
                  </SidebarMenuItem>
                )
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  )
}
