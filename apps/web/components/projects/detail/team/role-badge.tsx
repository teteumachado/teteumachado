'use client'

import { useTranslations } from 'next-intl'
import { Badge } from '@workspace/ui/components/badge'
import { cn } from '@workspace/ui/lib/utils'
import { cva } from 'class-variance-authority'

const roleVariants = cva('', {
  variants: {
    role: {
      owner:
        'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      admin: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      editor:
        'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400',
      viewer:
        'bg-slate-100 text-slate-700 dark:bg-slate-900/30 dark:text-slate-400',
    },
  },
  defaultVariants: {
    role: 'viewer',
  },
})

export type ProjectMemberRole = 'owner' | 'admin' | 'editor' | 'viewer'

type ProjectRoleBadgeProps = {
  role: ProjectMemberRole
  className?: string
}

export function ProjectRoleBadge({ role, className }: ProjectRoleBadgeProps) {
  const t = useTranslations('dashboard.projects.detail.team')
  const labels: Record<ProjectMemberRole, string> = {
    owner: t('roleOwner'),
    admin: t('roleAdmin'),
    editor: t('roleEditor'),
    viewer: t('roleViewer'),
  }

  return (
    <Badge variant="outline" className={cn(roleVariants({ role }), className)}>
      {labels[role]}
    </Badge>
  )
}
