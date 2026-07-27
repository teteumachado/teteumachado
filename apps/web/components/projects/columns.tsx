'use client'

import type { ColumnDef } from '@tanstack/react-table'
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
}

export const columns: ColumnDef<ProjectRow>[] = [
  {
    accessorKey: 'name',
    header: ({ column }) => (
      <DataTableColumnHeader column={column} title="Nome" />
    ),
  },
  {
    accessorKey: 'description',
    header: 'Descrição',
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
    header: 'Status',
    cell: ({ row }) => {
      const status = row.getValue('status') as ProjectRow['status']
      return <StatusBadge status={status} />
    },
  },
  {
    accessorKey: 'priority',
    header: 'Prioridade',
    cell: ({ row }) => {
      const priority = row.getValue('priority') as ProjectRow['priority']
      return <PriorityBadge priority={priority} />
    },
  },
  {
    accessorKey: 'owner',
    header: 'Responsável',
    cell: ({ row }) => {
      const owner = row.getValue('owner') as ProjectRow['owner']
      return <OwnerCell owner={owner} />
    },
  },
]
