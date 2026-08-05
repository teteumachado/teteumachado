'use client'

import type { ColumnDef, Column } from '@tanstack/react-table'
import { useTranslations } from 'next-intl'
import { DataTableColumnHeader } from '@/components/projects/data-table-column-header'
import { StatusBadge } from './status-badge'
import { ContactFormDialog } from './contact-form-dialog'
import { DeleteContactDialog } from './delete-contact-dialog'

export type ContactRow = {
  id: string
  name: string
  email: string | null
  phone: string | null
  company: string | null
  source: string | null
  notes: string | null
  status: 'new' | 'contacted' | 'qualified' | 'converted' | 'lost'
  createdAt: string
  updatedAt: string
  ownerId: string | null
  projectId: string | null
}

function NameHeader({ column }: { column: Column<ContactRow, unknown> }) {
  const t = useTranslations('dashboard.contacts.columns')
  return <DataTableColumnHeader column={column} title={t('name')} />
}

function EmailHeader() {
  const t = useTranslations('dashboard.contacts.columns')
  return t('email')
}

function CompanyHeader({ column }: { column: Column<ContactRow, unknown> }) {
  const t = useTranslations('dashboard.contacts.columns')
  return <DataTableColumnHeader column={column} title={t('company')} />
}

function ProjectHeader() {
  const t = useTranslations('dashboard.contacts.columns')
  return t('project')
}

function SourceHeader() {
  const t = useTranslations('dashboard.contacts.columns')
  return t('source')
}

function StatusHeader({ column }: { column: Column<ContactRow, unknown> }) {
  const t = useTranslations('dashboard.contacts.columns')
  return <DataTableColumnHeader column={column} title={t('status')} />
}

function ActionsHeader() {
  const t = useTranslations('dashboard.contacts.columns')
  return t('actions')
}

export const createColumns = (
  projectNameById: Map<string, string>,
  options: { hideProjectColumn?: boolean; editable?: boolean } = {}
): ColumnDef<ContactRow>[] => {
  const columns: ColumnDef<ContactRow>[] = [
    {
      accessorKey: 'name',
      header: ({ column }) => <NameHeader column={column} />,
    },
    {
      accessorKey: 'email',
      header: () => <EmailHeader />,
      cell: ({ row }) => {
        const email = row.getValue('email') as string | null
        return <span className="text-muted-foreground">{email ?? '—'}</span>
      },
    },
    {
      accessorKey: 'company',
      header: ({ column }) => <CompanyHeader column={column} />,
      cell: ({ row }) => {
        const company = row.getValue('company') as string | null
        return <span className="text-muted-foreground">{company ?? '—'}</span>
      },
    },
    {
      accessorKey: 'source',
      header: () => <SourceHeader />,
      cell: ({ row }) => {
        const source = row.getValue('source') as string | null
        return <span className="text-muted-foreground">{source ?? '—'}</span>
      },
    },
    {
      accessorKey: 'status',
      enableSorting: true,
      sortingFn: (rowA, rowB) => {
        const order = {
          new: 0,
          contacted: 1,
          qualified: 2,
          converted: 3,
          lost: 4,
        }
        const a = rowA.getValue('status') as keyof typeof order
        const b = rowB.getValue('status') as keyof typeof order
        return order[a] - order[b]
      },
      header: ({ column }) => <StatusHeader column={column} />,
      cell: ({ row }) => {
        const status = row.getValue('status') as ContactRow['status']
        return <StatusBadge status={status} />
      },
    },
  ]

  if (options.editable !== false) {
    columns.push({
      id: 'actions',
      header: () => <ActionsHeader />,
      cell: ({ row }) => (
        <div className="flex items-center gap-1">
          <ContactFormDialog contact={row.original} />
          <DeleteContactDialog contact={row.original} />
        </div>
      ),
    })
  }

  if (!options.hideProjectColumn) {
    const projectColumn: ColumnDef<ContactRow> = {
      accessorKey: 'projectId',
      filterFn: (row, _columnId, filterValue) =>
        row.getValue('projectId') === filterValue,
      header: () => <ProjectHeader />,
      cell: ({ row }) => {
        const projectId = row.getValue('projectId') as string | null
        const name = projectId ? projectNameById.get(projectId) : undefined
        return <span className="text-muted-foreground">{name ?? '—'}</span>
      },
    }
    columns.splice(3, 0, projectColumn)
  }

  return columns
}
