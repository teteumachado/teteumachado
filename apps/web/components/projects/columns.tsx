'use client'

import type { ColumnDef, Column } from '@tanstack/react-table'
import { useTranslations } from 'next-intl'
import { DataTableColumnHeader } from './data-table-column-header'
import { StatusBadge } from './status-badge'
import { PriorityBadge } from './priority-badge'
import { OwnerCell } from './owner-cell'

export type ProjectRow = {
  id: string
  name: string
  slug: string
  description: string | null
  status: 'backlog' | 'planned' | 'in_progress' | 'completed' | 'canceled'
  priority: 'urgent' | 'high' | 'medium' | 'low'
  createdAt: string
  updatedAt: string
  ownerId: string | null
  owner: { id: string; name: string; image: string | null } | null
  role: 'owner' | 'admin' | 'editor' | 'viewer' | null
  canEdit: boolean
  canManage: boolean
  canTransfer: boolean
}

function NameHeader({ column }: { column: Column<ProjectRow, unknown> }) {
  const t = useTranslations('dashboard.projects.columns')
  return <DataTableColumnHeader column={column} title={t('name')} />
}

function DescriptionHeader() {
  const t = useTranslations('dashboard.projects.columns')
  return t('description')
}

function StatusHeader({ column }: { column: Column<ProjectRow, unknown> }) {
  const t = useTranslations('dashboard.projects.columns')
  return <DataTableColumnHeader column={column} title={t('status')} />
}

function PriorityHeader({ column }: { column: Column<ProjectRow, unknown> }) {
  const t = useTranslations('dashboard.projects.columns')
  return <DataTableColumnHeader column={column} title={t('priority')} />
}

function OwnerHeader() {
  const t = useTranslations('dashboard.projects.columns')
  return t('owner')
}

export const columns: ColumnDef<ProjectRow>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => <NameHeader column={column} />,
  },
  {
    accessorKey: 'description',
    header: () => <DescriptionHeader />,
    cell: ({ row }) => {
      const desc = row.getValue('description') as string | null
      return (
        <span
          className="block truncate text-muted-foreground"
          style={{ maxWidth: 250 }}
        >
          {desc ?? '—'}
        </span>
      )
    },
  },
  {
    accessorKey: 'status',
    enableSorting: true,
    sortingFn: (rowA, rowB) => {
      const order = {
        in_progress: 0,
        planned: 1,
        backlog: 2,
        completed: 3,
        canceled: 4,
      }
      const a = rowA.getValue('status') as keyof typeof order
      const b = rowB.getValue('status') as keyof typeof order
      return order[a] - order[b]
    },
    header: ({ column }) => <StatusHeader column={column} />,
    cell: ({ row }) => {
      const status = row.getValue('status') as ProjectRow['status']
      return <StatusBadge status={status} />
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
      const priority = row.getValue('priority') as ProjectRow['priority']
      return <PriorityBadge priority={priority} />
    },
  },
  {
    accessorKey: 'owner',
    header: () => <OwnerHeader />,
    cell: ({ row }) => {
      const owner = row.getValue('owner') as ProjectRow['owner']
      return <OwnerCell owner={owner} />
    },
  },
]
