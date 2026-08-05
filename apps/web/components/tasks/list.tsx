'use client'

import { useCallback, useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useRouter, usePathname } from '@/i18n/navigation'
import { IconTable, IconLayoutKanban } from '@tabler/icons-react'
import { useTasks } from '@/http/get-tasks'
import { useProjectTasks } from '@/http/get-project-tasks'
import { useProjects } from '@/http/get-projects'
import { useUsers } from '@/http/get-users'
import { buildTaskColumns } from './columns'
import { DataTable } from '../projects/data-table'
import { TasksBoard } from './board'
import { TaskDialog } from './task-dialog'
import { TaskStatusBadge, TASK_STATUS_LABEL } from './status-badge'
import { TaskTypeBadge, TASK_TYPE_LABEL } from './type-badge'
import { PriorityBadge, PRIORITY_LABEL } from '../projects/priority-badge'
import { KanbanSearchInput } from '@/components/kanban/search-input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select'
import { Button } from '@workspace/ui/components/button'
import { cn } from '@workspace/ui/lib/utils'
import type { TaskRow } from './types'

type TasksViewProps = {
  projectId?: string
  canEdit?: boolean
}

export const TasksView = ({ projectId, canEdit = true }: TasksViewProps) => {
  const t = useTranslations('dashboard.tasks')
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const view = searchParams.get('view') ?? 'kanban'

  const globalQuery = useTasks()
  const projectQuery = useProjectTasks(projectId ?? '')
  const { data, isLoading, isError, error } = projectId
    ? projectQuery
    : globalQuery

  const { data: projects } = useProjects()
  const { data: users } = useUsers()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [priorityFilter, setPriorityFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [projectFilter, setProjectFilter] = useState<string>('all')
  const [assigneeFilter, setAssigneeFilter] = useState<string>('all')
  const [editingTask, setEditingTask] = useState<TaskRow | null>(null)

  const setView = useCallback(
    (next: string) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set('view', next)
      router.push(`${pathname}?${params.toString()}`)
    },
    [searchParams, router, pathname]
  )

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase()
    return ((Array.isArray(data) ? data : []) as TaskRow[]).filter((row) => {
      if (statusFilter !== 'all' && row.status !== statusFilter) return false
      if (priorityFilter !== 'all' && row.priority !== priorityFilter)
        return false
      if (typeFilter !== 'all' && row.type !== typeFilter) return false
      if (projectFilter !== 'all' && row.projectId !== projectFilter)
        return false
      if (assigneeFilter !== 'all' && row.assigneeId !== assigneeFilter)
        return false
      if (!query) return true
      return [row.title, row.description].some((field) =>
        (field ?? '').toLowerCase().includes(query)
      )
    })
  }, [
    data,
    search,
    statusFilter,
    priorityFilter,
    typeFilter,
    projectFilter,
    assigneeFilter,
  ])

  const columns = useMemo(
    () => buildTaskColumns({ showProject: !projectId }),
    [projectId]
  )

  if (isLoading)
    return <p className="text-sm text-muted-foreground">{t('loading')}</p>
  if (isError)
    return (
      <p className="text-sm text-destructive">
        {t('error')}: {error.message}
      </p>
    )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          className={cn(view === 'kanban' && 'bg-muted')}
          onClick={() => setView('kanban')}
        >
          <IconLayoutKanban className="size-4" />
          {t('view.board')}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className={cn(view === 'table' && 'bg-muted')}
          onClick={() => setView('table')}
        >
          <IconTable className="size-4" />
          {t('view.table')}
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <KanbanSearchInput
          value={search}
          onChange={setSearch}
          placeholder={t('filterByTitle')}
        />
        <Select
          value={statusFilter}
          onValueChange={(value) => setStatusFilter(value ?? 'all')}
        >
          <SelectTrigger className="w-44" size="sm">
            <SelectValue placeholder={t('allStatuses')}>
              {statusFilter === 'all' ? (
                t('allStatuses')
              ) : (
                <TaskStatusBadge
                  status={statusFilter as keyof typeof TASK_STATUS_LABEL}
                />
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('allStatuses')}</SelectItem>
            {(
              Object.keys(TASK_STATUS_LABEL) as Array<
                keyof typeof TASK_STATUS_LABEL
              >
            ).map((status) => (
              <SelectItem key={status} value={status}>
                <TaskStatusBadge status={status} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={priorityFilter}
          onValueChange={(value) => setPriorityFilter(value ?? 'all')}
        >
          <SelectTrigger className="w-44" size="sm">
            <SelectValue placeholder={t('allPriorities')}>
              {priorityFilter === 'all' ? (
                t('allPriorities')
              ) : (
                <PriorityBadge
                  priority={priorityFilter as keyof typeof PRIORITY_LABEL}
                />
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('allPriorities')}</SelectItem>
            {(
              Object.keys(PRIORITY_LABEL) as Array<keyof typeof PRIORITY_LABEL>
            ).map((priority) => (
              <SelectItem key={priority} value={priority}>
                <PriorityBadge priority={priority} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={typeFilter}
          onValueChange={(value) => setTypeFilter(value ?? 'all')}
        >
          <SelectTrigger className="w-44" size="sm">
            <SelectValue placeholder={t('allTypes')}>
              {typeFilter === 'all' ? (
                t('allTypes')
              ) : (
                <TaskTypeBadge
                  type={typeFilter as keyof typeof TASK_TYPE_LABEL}
                />
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('allTypes')}</SelectItem>
            {(
              Object.keys(TASK_TYPE_LABEL) as Array<keyof typeof TASK_TYPE_LABEL>
            ).map((type) => (
              <SelectItem key={type} value={type}>
                <TaskTypeBadge type={type} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {!projectId && (
          <>
            <Select
              value={projectFilter}
              onValueChange={(value) => setProjectFilter(value ?? 'all')}
            >
              <SelectTrigger className="w-44" size="sm">
                <SelectValue placeholder={t('allProjects')}>
                  {projectFilter === 'all'
                    ? t('allProjects')
                    : (projects ?? []).find((p) => p.id === projectFilter)
                        ?.name}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('allProjects')}</SelectItem>
                {(projects ?? []).map((project) => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={assigneeFilter}
              onValueChange={(value) => setAssigneeFilter(value ?? 'all')}
            >
              <SelectTrigger className="w-44" size="sm">
                <SelectValue placeholder={t('allAssignees')}>
                  {assigneeFilter === 'all'
                    ? t('allAssignees')
                    : (users ?? []).find((u) => u.id === assigneeFilter)?.name}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('allAssignees')}</SelectItem>
                {(users ?? []).map((user) => (
                  <SelectItem key={user.id} value={user.id}>
                    {user.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </>
        )}
        <div className="flex-1" />
        {canEdit && <TaskDialog projectId={projectId} />}
      </div>
      {view === 'table' ? (
        <DataTable
          columns={columns}
          data={rows}
          onRowClick={
            canEdit ? (row) => setEditingTask(row) : undefined
          }
          noResultsText={t('noTasks')}
          previousText={t('previous')}
          nextText={t('next')}
        />
      ) : (
        <TasksBoard
          tasks={rows}
          showProject={!projectId}
          onEditTask={canEdit ? setEditingTask : () => {}}
          canDrag={canEdit}
        />
      )}
    </div>
  )
}
