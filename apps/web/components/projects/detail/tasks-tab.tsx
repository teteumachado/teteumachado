'use client'

import { useTranslations } from 'next-intl'
import { IconTool } from '@tabler/icons-react'

export function TasksTab() {
  const t = useTranslations('dashboard.projects.detail')
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
      <IconTool className="size-8 text-muted-foreground" />
      <p className="text-sm text-muted-foreground">{t('tasksComingSoon')}</p>
    </div>
  )
}
