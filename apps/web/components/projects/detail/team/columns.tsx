'use client'

import { useTranslations } from 'next-intl'
import type { ColumnDef } from '@tanstack/react-table'

import { DataTableColumnHeader } from '@/components/projects/data-table-column-header'
import { OwnerCell } from '@/components/projects/owner-cell'
import { ProjectRoleBadge, type ProjectMemberRole } from './role-badge'
import { EditMemberRoleDialog } from './edit-member-role-dialog'
import { RemoveMemberDialog } from './remove-member-dialog'

export type MemberRow = {
  id: string
  projectId: string
  userId: string
  role: ProjectMemberRole
  user: { id: string; name: string; image: string | null }
}

export function useMemberColumns(
  projectId: string,
  canManage: boolean
): ColumnDef<MemberRow>[] {
  const t = useTranslations('dashboard.projects.detail.team')

  const columns: ColumnDef<MemberRow>[] = [
    {
      id: 'name',
      accessorFn: (row) => row.user.name,
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('member')} />
      ),
      cell: ({ row }) => <OwnerCell owner={row.original.user} />,
    },
    {
      accessorKey: 'role',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('role')} />
      ),
      cell: ({ row }) => <ProjectRoleBadge role={row.original.role} />,
    },
  ]

  if (canManage) {
    columns.push({
      id: 'actions',
      header: t('actions'),
      cell: ({ row }) => {
        const member = row.original
        if (member.role === 'owner') return null
        return (
          <div className="flex items-center gap-1">
            <EditMemberRoleDialog projectId={projectId} member={member} />
            <RemoveMemberDialog projectId={projectId} member={member} />
          </div>
        )
      },
    })
  }

  return columns
}
