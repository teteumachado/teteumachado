'use client'

import { useTranslations } from 'next-intl'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'

import { useBreadcrumbLabel } from '@/components/dashboard/breadcrumb-context'
import { useProject } from '@/http/get-project'
import { StatusBadge } from '../status-badge'
import { PriorityBadge } from '../priority-badge'
import { cn } from '@workspace/ui/lib/utils'
import { OverviewTab } from './overview-tab'
import { ProjectContacts } from './project-contacts'
import { CanvasTab } from './canvas-tab'
import { TasksTab } from './tasks-tab'

type TabId = 'overview' | 'contacts' | 'canvas' | 'tasks'

const TABS: TabId[] = ['overview', 'contacts', 'canvas', 'tasks']

export function ProjectDetail({ projectId }: { projectId: string }) {
  const t = useTranslations('dashboard.projects.detail')
  const { data, isLoading, isError, error } = useProject(projectId)
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const rawTab = searchParams.get('tab')
  const tab: TabId =
    rawTab && TABS.includes(rawTab as TabId) ? (rawTab as TabId) : 'overview'

  useBreadcrumbLabel(projectId, data?.name ?? projectId)

  if (isLoading)
    return <p className="text-sm text-muted-foreground">{t('loading')}</p>
  if (isError)
    return (
      <p className="text-sm text-destructive">
        {t('notFound')}: {error.message}
      </p>
    )
  if (!data) return null

  const tabLabels: Record<TabId, string> = {
    overview: t('tabs.overview'),
    contacts: t('tabs.contacts'),
    canvas: t('tabs.canvas'),
    tasks: t('tabs.tasks'),
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="font-heading text-2xl font-medium">{data.name}</h1>
        <StatusBadge status={data.status} />
        <PriorityBadge priority={data.priority} />
      </div>
      <div className="flex gap-1 border-b">
        {TABS.map((tabId) => (
          <button
            key={tabId}
            className={cn(
              'border-b-2 px-3 py-2 text-sm font-medium text-muted-foreground transition-colors',
              tab === tabId
                ? 'border-primary text-foreground'
                : 'border-transparent hover:text-foreground'
            )}
            onClick={() => router.push(pathname + `?tab=${tabId}`)}
          >
            {tabLabels[tabId]}
          </button>
        ))}
      </div>
      {tab === 'overview' && <OverviewTab project={data} />}
      {tab === 'contacts' && <ProjectContacts projectId={projectId} />}
      {tab === 'canvas' && <CanvasTab projectId={projectId} />}
      {tab === 'tasks' && <TasksTab />}
    </div>
  )
}
