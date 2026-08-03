'use client'

import type { ColumnDef, Column } from '@tanstack/react-table'
import { useTranslations } from 'next-intl'
import { DataTableColumnHeader } from '../projects/data-table-column-header'
import { PriorityBadge } from '../projects/priority-badge'
import { OwnerCell } from '../projects/owner-cell'
import { TaskStatusBadge } from './status-badge'
import { TaskTypeBadge } from './type-badge'
import type { TaskRow } from './types'

function TitleHeader({ column }: { column: Column<TaskRow, unknown> }) {
  const t = useTranslations('dashboard.tasks.columns')
  return <DataTableColumnHeader column={column} title={t('title')} />
}

function ProjectHeader() {
  const t = useTranslations('dashboard.tasks.columns')
  return t('project')
}

function StatusHeader({ column }: { column: Column<TaskRow, unknown> }) {
  const t = useTranslations('dashboard.tasks.columns')
  return <DataTableColumnHeader column={column} title={t('status')} />
}

function PriorityHeader({ column }: { column: Column<TaskRow, unknown> }) {
  const t = useTranslations('dashboard.tasks.columns')
  return <DataTableColumnHeader column={column} title={t('priority')} />
}

function TypeHeader() {
  const t = useTranslations('dashboard.tasks.columns')
  return t('type')
}

function DueDateHeader({ column }: { column: Column<TaskRow, unknown> }) {
  const t = useTranslations('dashboard.tasks.columns')
  return <DataTableColumnHeader column={column} title={t('dueDate')} />
}

function AssigneeHeader() {
  const t = useTranslations('dashboard.tasks.columns')
  return t('assignee')
}

export const formatDueDate = (value: string | Date | null) => {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('pt-BR')
}

type BuildColumnsOptions = {
  showProject?: boolean
}

export function buildTaskColumns({
  showProject = true,
}: BuildColumnsOptions = {}): ColumnDef<TaskRow>[] {
  const columns: ColumnDef<TaskRow>[] = [
    {
      accessorKey: 'title',
      header: ({ column }) => <TitleHeader column={column} />,
    },
  ]

  if (showProject) {
    columns.push({
      accessorKey: 'project',
      header: () => <ProjectHeader />,
      cell: ({ row }) => {
        const project = row.getValue('project') as TaskRow['project']
        return (
          <span className="text-muted-foreground">{project?.name ?? '—'}</span>
        )
      },
    })
  }

  columns.push(
    {
      accessorKey: 'status',
      enableSorting: true,
      sortingFn: (rowA, rowB) => {
        const order = {
          in_progress: 0,
          todo: 1,
          backlog: 2,
          done: 3,
          canceled: 4,
        }
        const a = rowA.getValue('status') as keyof typeof order
        const b = rowB.getValue('status') as keyof typeof order
        return order[a] - order[b]
      },
      header: ({ column }) => <StatusHeader column={column} />,
      cell: ({ row }) => {
        const status = row.getValue('status') as TaskRow['status']
        return <TaskStatusBadge status={status} />
      },
    },
    {
      accessorKey: 'priority',
      enableSorting: true,
      sortingFn: (rowA, rowB) => {
        const order = { urgent: 0, high: 1, medium: 2, low: 3 }
        const a = rowA.getValue('priority') as keyof typeof order
        const b = rowB.getValue('priority') as keyof typeof order
        return order[a] - order[b]
      },
      header: ({ column }) => <PriorityHeader column={column} />,
      cell: ({ row }) => {
        const priority = row.getValue('priority') as TaskRow['priority']
        return <PriorityBadge priority={priority} />
      },
    },
    {
      accessorKey: 'type',
      header: () => <TypeHeader />,
      cell: ({ row }) => {
        const type = row.getValue('type') as TaskRow['type']
        return <TaskTypeBadge type={type} />
      },
    },
    {
      accessorKey: 'dueDate',
      enableSorting: true,
      sortingFn: (rowA, rowB) => {
        const a = rowA.getValue('dueDate') as string | Date | null
        const b = rowB.getValue('dueDate') as string | Date | null
        const timeA = a ? new Date(a).getTime() : Number.MAX_SAFE_INTEGER
        const timeB = b ? new Date(b).getTime() : Number.MAX_SAFE_INTEGER
        return timeA - timeB
      },
      header: ({ column }) => <DueDateHeader column={column} />,
      cell: ({ row }) => {
        const dueDate = row.getValue('dueDate') as string | Date | null
        return (
          <span className="text-muted-foreground">
            {formatDueDate(dueDate)}
          </span>
        )
      },
    },
    {
      accessorKey: 'assignee',
      header: () => <AssigneeHeader />,
      cell: ({ row }) => {
        const assignee = row.getValue('assignee') as TaskRow['assignee']
        return <OwnerCell owner={assignee ?? null} />
      },
    }
  )

  return columns
}
