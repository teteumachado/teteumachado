'use client'

import Link from 'next/link'
import { usePathname } from '@/i18n/navigation'
import { useTranslations } from 'next-intl'
import { useRouter } from '@/i18n/navigation'
import { authClient } from '@/lib/auth-client'
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@workspace/ui/components/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@workspace/ui/components/dropdown-menu'
import {
  IconChecklist,
  IconDashboard,
  IconFolders,
  IconLogout,
  IconSettings,
  IconUsers,
} from '@tabler/icons-react'
import { toast } from 'sonner'

export function Navbar() {
  const router = useRouter()
  const pathname = usePathname()
  const t = useTranslations('dashboard.nav')
  const userT = useTranslations('dashboard.user')
  const { data: session } = authClient.useSession()
  const user = session?.user

  const tabs = [
    {
      name: t('dashboard'),
      href: '/dashboard',
      icon: <IconDashboard size={18} />,
    },
    {
      name: t('projects'),
      href: '/dashboard/projects',
      icon: <IconFolders size={18} />,
    },
    {
      name: t('tasks'),
      href: '/dashboard/tasks',
      icon: <IconChecklist size={18} />,
    },
    {
      name: t('contacts'),
      href: '/dashboard/contacts',
      icon: <IconUsers size={18} />,
    },
    {
      name: t('settings'),
      href: '/dashboard/settings',
      icon: <IconSettings size={18} />,
    },
  ]

  const handleSignOut = async () => {
    await authClient.signOut({
      fetchOptions: {
        onSuccess: () => {
          router.push('/login')
        },
        onError: (error) => {
          toast.error(error.error.message)
        },
      },
    })
  }

  return (
    <header className="flex h-14 items-stretch justify-between border-b px-4 lg:px-6">
      <nav className="flex h-full items-stretch">
        {tabs.map((tab) => {
          const active = pathname === tab.href
          return (
            <Link
              key={tab.href}
              href={tab.href}
              className={`group/tab relative flex h-full items-center justify-center gap-1.5 border-r border-foreground/4 px-4 py-3 transition-colors duration-150 ${
                active
                  ? 'border-b-2 border-b-foreground bg-background text-foreground'
                  : 'bg-transparent text-foreground/65 hover:border-b-2 hover:border-b-muted-foreground/60 hover:text-foreground'
              }`}
            >
              {tab.icon}
              <span className="font-sans text-sm font-medium whitespace-nowrap transition-colors duration-150">
                {tab.name}
              </span>
            </Link>
          )
        })}
      </nav>

      <div className="flex items-center">
        <DropdownMenu>
          <DropdownMenuTrigger className="flex h-10 items-center gap-2 rounded-lg px-2 text-sm font-medium outline-hidden transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring data-[popup-open]:bg-muted">
            <Avatar size="sm">
              <AvatarImage
                src={user?.image ?? undefined}
                alt={user?.name ?? userT('avatarAlt')}
              />
              <AvatarFallback>
                {user?.name?.[0] ?? userT('fallbackInitial')}
              </AvatarFallback>
            </Avatar>
            <div className="hidden text-left md:block">
              <p className="text-sm leading-tight font-medium">
                {user?.name ?? userT('fallbackName')}
              </p>
              <p className="text-xs leading-tight text-muted-foreground">
                {user?.email}
              </p>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent className="min-w-56" align="end" sideOffset={4}>
            <DropdownMenuGroup>
              <DropdownMenuLabel className="p-0 font-normal">
                <div className="flex items-center gap-2 px-1.5 py-1.5">
                  <Avatar size="sm">
                    <AvatarImage
                      src={user?.image ?? undefined}
                      alt={user?.name ?? userT('avatarAlt')}
                    />
                    <AvatarFallback>
                      {user?.name?.[0] ?? userT('fallbackInitial')}
                    </AvatarFallback>
                  </Avatar>
                  <div className="grid flex-1 text-left text-sm leading-tight">
                    <span className="truncate font-medium">
                      {user?.name ?? userT('fallbackName')}
                    </span>
                    <span className="truncate text-xs text-muted-foreground">
                      {user?.email}
                    </span>
                  </div>
                </div>
              </DropdownMenuLabel>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem
                onClick={() => router.push('/dashboard/settings')}
              >
                <IconSettings className="size-4" />
                {userT('account')}
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={handleSignOut}>
                <IconLogout className="size-4" />
                {userT('signOut')}
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  )
}
