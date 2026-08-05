'use client'

import { useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Link } from '@/i18n/navigation'
import { useProjects } from '@/http/get-projects'
import { useUpdateProject } from '@/http/update-project'
import { StatusBadge, STATUS_LABEL } from './status-badge'
import { PriorityBadge, PRIORITY_LABEL } from './priority-badge'
import { OwnerCell } from './owner-cell'
import { CreateProjectDialog } from './create-dialog'
import { KanbanBoard } from '@/components/kanban/board'
import { KanbanSearchInput } from '@/components/kanban/search-input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select'
import type { ProjectRow } from './columns'

type ProjectStatus = keyof typeof STATUS_LABEL

type Priority = keyof typeof PRIORITY_LABEL

const COLUMNS: { id: ProjectStatus; label: string }[] = [
  { id: 'backlog', label: 'Backlog' },
  { id: 'planned', label: 'Planejado' },
  { id: 'in_progress', label: 'Em Andamento' },
  { id: 'completed', label: 'Concluído' },
  { id: 'canceled', label: 'Cancelado' },
]

const PRIORITY_ORDER: Record<Priority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
}

export const ProjectsBoard = () => {
  const t = useTranslations('dashboard.projects')
  const queryClient = useQueryClient()
  const { data, isLoading, error, isError } = useProjects()
  const { mutate } = useUpdateProject()
  const [search, setSearch] = useState('')
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all')

  const grouped = useMemo(() => {
    const query = search.trim().toLowerCase()
    const rows = (Array.isArray(data) ? data : []) as ProjectRow[]
    const filtered = rows.filter((row) => {
      if (priorityFilter !== 'all' && row.priority !== priorityFilter) {
        return false
      }
      if (!query) return true
      return [row.name, row.description].some((field) =>
        (field ?? '').toLowerCase().includes(query)
      )
    })

    const map = new Map<ProjectStatus, ProjectRow[]>()
    for (const col of COLUMNS) map.set(col.id, [])
    for (const row of filtered) {
      map.get(row.status)?.push(row)
    }
    return COLUMNS.map((col) => ({
      id: col.id,
      title: <StatusBadge status={col.id} />,
      items: (map.get(col.id) ?? []).sort(
        (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
      ),
    }))
  }, [data, search, priorityFilter])

  const handleMoveItem = (projectId: string, status: string) => {
    const previous = queryClient.getQueryData<ProjectRow[]>(['projects'])
    queryClient.setQueryData<ProjectRow[]>(['projects'], (rows) =>
      rows?.map((row) =>
        row.id === projectId ? { ...row, status: status as ProjectStatus } : row
      )
    )
    mutate(
      { id: projectId, data: { status: status as ProjectStatus } },
      {
        onError: (err) => {
          queryClient.setQueryData(['projects'], previous)
          toast.error(err.message)
        },
      }
    )
  }

  if (isLoading)
    return <p className="text-sm text-muted-foreground">carregando...</p>
  if (isError)
    return <p className="text-sm text-destructive">erro: {error.message}</p>

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <KanbanSearchInput
          value={search}
          onChange={setSearch}
          placeholder={t('filterByName')}
        />
        <Select
          value={priorityFilter}
          onValueChange={(next) => setPriorityFilter(next as Priority | 'all')}
        >
          <SelectTrigger className="w-44" size="sm">
            <SelectValue placeholder={t('allPriorities')}>
              {priorityFilter === 'all' ? (
                t('allPriorities')
              ) : (
                <PriorityBadge priority={priorityFilter} />
              )}
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('allPriorities')}</SelectItem>
            {(Object.keys(PRIORITY_LABEL) as Priority[]).map((priority) => (
              <SelectItem key={priority} value={priority}>
                <PriorityBadge priority={priority} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <div className="flex-1" />
        <CreateProjectDialog />
      </div>
      <KanbanBoard
        columns={grouped}
        getItemId={(project: ProjectRow) => project.id}
        onMoveItem={handleMoveItem}
        isItemDraggable={(project: ProjectRow) => project.canEdit}
        renderCard={(project: ProjectRow) => <Card project={project} />}
      />
    </div>
  )
}

function Card({ project }: { project: ProjectRow }) {
  return (
    <div className="rounded-md border bg-card p-3 text-sm shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <Link
          href={`/dashboard/projects/${project.id}`}
          className="truncate font-medium hover:underline"
        >
          {project.name}
        </Link>
        <PriorityBadge priority={project.priority} />
      </div>
      {project.description && (
        <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">
          {project.description}
        </p>
      )}
      {project.owner && (
        <div className="mt-2">
          <OwnerCell owner={project.owner} />
        </div>
      )}
    </div>
  )
}
