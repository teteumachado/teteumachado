'use client'

import { useTranslations } from 'next-intl'
import type { ColumnDef } from '@tanstack/react-table'
import * as React from 'react'
import { authClient } from '@/lib/auth-client'
import { useIsClient } from '@/lib/use-is-client'
import { DataTableColumnHeader } from '@/components/projects/data-table-column-header'
import { RoleBadge } from './role-badge'
import { EditRoleDialog } from './edit-role-dialog'
import { DeleteUserDialog } from './delete-user-dialog'

export type UserRow = {
  id: string
  name: string
  email: string
  image: string | null
  systemRole: 'OWNER' | 'ADMIN' | 'USER'
  createdAt: string
}

function ActionsCell({ user }: { user: UserRow }) {
  const isClient = useIsClient()
  const { data: session } = authClient.useSession()
  const currentUserId = session?.user?.id
  const currentRole = (session?.user as { systemRole?: string } | undefined)
    ?.systemRole as 'OWNER' | 'ADMIN' | 'USER' | undefined
  const isOwner = currentRole === 'OWNER'

  if (!isClient) return null
  if (user.id === currentUserId) return null
  if (!isOwner) return null

  return (
    <div className="flex items-center gap-1">
      <EditRoleDialog user={user} />
      <DeleteUserDialog user={user} />
    </div>
  )
}

export function useColumns(): ColumnDef<UserRow>[] {
  const t = useTranslations('settings.team')

  const { data: session } = authClient.useSession()
  const currentRole = (session?.user as { systemRole?: string } | undefined)
    ?.systemRole as 'OWNER' | 'ADMIN' | 'USER' | undefined
  const isOwner = currentRole === 'OWNER'

  const columns: ColumnDef<UserRow>[] = [
    {
      accessorKey: 'name',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('name')} />
      ),
    },
    {
      accessorKey: 'email',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('email')} />
      ),
    },
    {
      accessorKey: 'systemRole',
      header: ({ column }) => (
        <DataTableColumnHeader column={column} title={t('role')} />
      ),
      cell: ({ row }) => {
        const role = row.getValue('systemRole') as UserRow['systemRole']
        return <RoleBadge role={role} />
      },
    },
  ]
  if (isOwner) {
    columns.push({
      id: 'actions',
      header: t('actions'),
      cell: ({ row }) => <ActionsCell user={row.original} />,
    })
  }

  return columns
}
