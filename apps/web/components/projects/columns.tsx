'use client'

import type { ColumnDef } from '@tanstack/react-table'
import { Badge } from '@workspace/ui/components/badge'
import { DataTableColumnHeader } from './data-table-column-header'

const STATUS_LABEL: Record<string, string> = {
  backlog: 'Backlog',
  planned: 'Planejado',
  in_progress: 'Em Andamento',
  completed: 'Concluído',
  canceled: 'Cancelado',
}

const STATUS_VARIANT: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'> = {
  backlog: 'secondary',
  planned: 'outline',
  in_progress: 'default',
  completed: 'default',
  canceled: 'destructive',
}

export type ProjectRow = {
  id: string
  name: string
  slug: string
  description: string | null
  status: 'backlog' | 'planned' | 'in_progress' | 'completed' | 'canceled'
  createdAt: string
  updatedAt: string
  ownerId: string | null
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
        <span className="block truncate text-muted-foreground" style={{ maxWidth: 250 }}>
          {desc ?? '—'}
        </span>
      )
    },
  },
  {
    accessorKey: 'status',
    header: 'Status',
    cell: ({ row }) => {
      const status = row.getValue('status') as keyof typeof STATUS_LABEL
      return (
        <Badge variant={STATUS_VARIANT[status]}>
          {STATUS_LABEL[status]}
        </Badge>
      )
    },
  },
]
