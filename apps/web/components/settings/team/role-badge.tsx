'use client'

import { useTranslations } from 'next-intl'
import { Badge } from '@workspace/ui/components/badge'
import { cn } from '@workspace/ui/lib/utils'
import { cva } from 'class-variance-authority'

const roleVariants = cva('', {
  variants: {
    role: {
      OWNER:
        'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      ADMIN: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      USER: 'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400',
    },
  },
  defaultVariants: {
    role: 'USER',
  },
})

type RoleBadgeProps = {
  role: 'OWNER' | 'ADMIN' | 'USER'
  className?: string
}

export function RoleBadge({ role, className }: RoleBadgeProps) {
  const t = useTranslations('settings.team')
  const labels = {
    OWNER: t('roleOwner'),
    ADMIN: t('roleAdmin'),
    USER: t('roleUser'),
  }

  return (
    <Badge variant="outline" className={cn(roleVariants({ role }), className)}>
      {labels[role]}
    </Badge>
  )
}
