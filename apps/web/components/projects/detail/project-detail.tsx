'use client'

import { useCallback, useState } from 'react'
import { useTranslations } from 'next-intl'
import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { toast } from 'sonner'

import { useBreadcrumbLabel } from '@/components/dashboard/breadcrumb-context'
import { useProject } from '@/http/get-project'
import { useUpdateProject } from '@/http/update-project'
import { StatusBadge, STATUS_LABEL } from '../status-badge'
import { PriorityBadge, PRIORITY_LABEL } from '../priority-badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@workspace/ui/components/select'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@workspace/ui/components/tooltip'
import { Input } from '@workspace/ui/components/input'
import { cn } from '@workspace/ui/lib/utils'
import { OverviewTab } from './overview-tab'
import { ProjectContacts } from './project-contacts'
import { CanvasTab } from './canvas-tab'
import { TasksTab } from './tasks-tab'
import { TeamTab } from './team-tab'

type TabId = 'overview' | 'contacts' | 'canvas' | 'tasks' | 'team'

type ProjectStatus = keyof typeof STATUS_LABEL
type ProjectPriority = keyof typeof PRIORITY_LABEL

const TABS: TabId[] = ['overview', 'contacts', 'canvas', 'tasks', 'team']

export function ProjectDetail({ projectId }: { projectId: string }) {
  const t = useTranslations('dashboard.projects.detail')
  const { data, isLoading, isError, error } = useProject(projectId)
  const { mutate } = useUpdateProject()
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const rawTab = searchParams.get('tab')
  const tab: TabId =
    rawTab && TABS.includes(rawTab as TabId) ? (rawTab as TabId) : 'overview'

  const setTab = useCallback(
    (tabId: TabId) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set('tab', tabId)
      router.push(`${pathname}?${params.toString()}`)
    },
    [searchParams, router, pathname]
  )

  const [editingName, setEditingName] = useState(false)
  const [draftName, setDraftName] = useState('')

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

  const canEdit = data.canEdit
  const canManage = data.canManage
  const canTransfer = data.canTransfer

  const tabLabels: Record<TabId, string> = {
    overview: t('tabs.overview'),
    contacts: t('tabs.contacts'),
    canvas: t('tabs.canvas'),
    tasks: t('tabs.tasks'),
    team: t('tabs.team'),
  }

  const startEditName = () => {
    setDraftName(data.name)
    setEditingName(true)
  }

  const cancelEditName = () => {
    setEditingName(false)
    setDraftName('')
  }

  const saveName = () => {
    const next = draftName.trim()
    if (next.length < 3) {
      toast.error(t('nameMinLength'))
      return
    }
    if (next === data.name) {
      setEditingName(false)
      return
    }
    mutate(
      { id: projectId, data: { name: next } },
      {
        onSuccess: () => {
          setEditingName(false)
          setDraftName('')
        },
        onError: (err) => toast.error(err.message),
      }
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        {editingName ? (
          <Input
            autoFocus
            value={draftName}
            onChange={(e) => setDraftName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') saveName()
              if (e.key === 'Escape') cancelEditName()
            }}
            onBlur={saveName}
            className="h-9 max-w-md text-2xl font-heading font-medium"
          />
        ) : canEdit ? (
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger
                render={
                  <h1
                    className="font-heading text-2xl font-medium"
                    onClick={startEditName}
                  >
                    {data.name}
                  </h1>
                }
              />
              <TooltipContent>{t('renameHint')}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
        ) : (
          <h1 className="font-heading text-2xl font-medium">{data.name}</h1>
        )}
        <Select
          value={data.status}
          disabled={!canEdit}
          onValueChange={(value) => {
            if (value)
              mutate(
                { id: projectId, data: { status: value as ProjectStatus } },
                { onError: (err) => toast.error(err.message) }
              )
          }}
        >
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger
                render={
                  <SelectTrigger className="border-none bg-transparent p-1 shadow-none focus-visible:ring-0 [&_[data-slot='select-icon']]:hidden">
                    <StatusBadge
                      status={data.status}
                      className="cursor-pointer"
                    />
                  </SelectTrigger>
                }
              />
              <TooltipContent>{t('statusHint')}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <SelectContent align="start">
            {(Object.keys(STATUS_LABEL) as ProjectStatus[]).map((key) => (
              <SelectItem key={key} value={key}>
                <StatusBadge status={key} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={data.priority}
          disabled={!canEdit}
          onValueChange={(value) => {
            if (value)
              mutate(
                { id: projectId, data: { priority: value as ProjectPriority } },
                { onError: (err) => toast.error(err.message) }
              )
          }}
        >
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger
                render={
                  <SelectTrigger className="border-none bg-transparent p-1 shadow-none focus-visible:ring-0 [&_[data-slot='select-icon']]:hidden">
                    <PriorityBadge
                      priority={data.priority}
                      className="cursor-pointer"
                    />
                  </SelectTrigger>
                }
              />
              <TooltipContent>{t('priorityHint')}</TooltipContent>
            </Tooltip>
          </TooltipProvider>
          <SelectContent align="start">
            {(Object.keys(PRIORITY_LABEL) as ProjectPriority[]).map((key) => (
              <SelectItem key={key} value={key}>
                <PriorityBadge priority={key} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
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
            onClick={() => setTab(tabId)}
          >
            {tabLabels[tabId]}
          </button>
        ))}
      </div>
      {tab === 'overview' && (
        <OverviewTab
          project={data}
          canEdit={canEdit}
          canTransfer={canTransfer}
        />
      )}
      {tab === 'contacts' && (
        <ProjectContacts projectId={projectId} canEdit={canEdit} />
      )}
      {tab === 'canvas' && <CanvasTab projectId={projectId} canEdit={canEdit} />}
      {tab === 'tasks' && (
        <TasksTab projectId={projectId} canEdit={canEdit} />
      )}
      {tab === 'team' && (
        <TeamTab
          projectId={projectId}
          owner={data.owner ?? null}
          canManage={canManage}
          canTransfer={canTransfer}
        />
      )}
    </div>
  )
}