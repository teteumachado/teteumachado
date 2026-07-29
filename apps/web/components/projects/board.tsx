'use client'

import { useMemo } from 'react'
import { toast } from 'sonner'
import { useProjects } from '@/http/get-projects'
import { useUpdateProject } from '@/http/update-project'
import { StatusBadge, STATUS_LABEL } from './status-badge'
import { PriorityBadge } from './priority-badge'
import { OwnerCell } from './owner-cell'
import { KanbanBoard, KanbanStatusSelect } from '@/components/kanban/board'
import type { ProjectRow } from './columns'

type ProjectStatus = keyof typeof STATUS_LABEL

const COLUMNS: { id: ProjectStatus; label: string }[] = [
  { id: 'backlog', label: 'Backlog' },
  { id: 'planned', label: 'Planejado' },
  { id: 'in_progress', label: 'Em Andamento' },
  { id: 'completed', label: 'Concluído' },
  { id: 'canceled', label: 'Cancelado' },
]

const STATUS_OPTIONS = COLUMNS.map(({ id, label }) => ({
  value: id as ProjectStatus,
  label,
  badge: <StatusBadge status={id} />,
}))

export const ProjectsBoard = () => {
  const { data, isLoading, error, isError } = useProjects()
  const { mutate } = useUpdateProject()

  const grouped = useMemo(() => {
    const map = new Map<ProjectStatus, ProjectRow[]>()
    for (const col of COLUMNS) map.set(col.id, [])
    for (const row of (Array.isArray(data) ? data : []) as ProjectRow[]) {
      map.get(row.status)?.push(row)
    }
    return COLUMNS.map((col) => ({
      id: col.id,
      title: <StatusBadge status={col.id} />,
      items: map.get(col.id) ?? [],
    }))
  }, [data])

  const handleStatusChange = (project: ProjectRow, status: ProjectStatus) => {
    mutate(
      { id: project.id, data: { status } },
      { onError: (err) => toast.error(err.message) },
    )
  }

  if (isLoading)
    return <p className="text-sm text-muted-foreground">carregando...</p>
  if (isError)
    return <p className="text-sm text-destructive">erro: {error.message}</p>

  return (
    <KanbanBoard
      columns={grouped}
      renderCard={(project: ProjectRow) => (
        <Card
          project={project}
          onStatusChange={(status) => handleStatusChange(project, status)}
        />
      )}
    />
  )
}

function Card({
  project,
  onStatusChange,
}: {
  project: ProjectRow
  onStatusChange: (status: ProjectStatus) => void
}) {
  return (
    <div className="rounded-md border bg-card p-3 text-sm shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <p className="font-medium truncate">{project.name}</p>
        <PriorityBadge priority={project.priority} />
      </div>
      {project.description && (
        <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
          {project.description}
        </p>
      )}
      {project.owner && (
        <div className="mt-2">
          <OwnerCell owner={project.owner} />
        </div>
      )}
      <div className="mt-2">
        <KanbanStatusSelect
          value={project.status}
          options={STATUS_OPTIONS}
          onChange={onStatusChange}
        />
      </div>
    </div>
  )
}
