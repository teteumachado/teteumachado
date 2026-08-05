'use client'

import { useTranslations } from 'next-intl'

import { authClient } from '@/lib/auth-client'
import { useIsClient } from '@/lib/use-is-client'
import { useProjectMembers } from '@/http/get-project-members'
import { DataTable } from '@/components/settings/team/data-table'
import { OwnerCell } from '@/components/projects/owner-cell'
import { useMemberColumns, type MemberRow } from './team/columns'
import { AddMemberCombobox } from './team/add-member-combobox'
import { OwnerSelect } from './team/owner-select'

type TeamTabProps = {
  projectId: string
  owner: { id: string; name: string; image: string | null } | null
}

export function TeamTab({ projectId, owner }: TeamTabProps) {
  const t = useTranslations('dashboard.projects.detail.team')
  const isClient = useIsClient()
  const { data: session } = authClient.useSession()
  const { data, isLoading, isError, error } = useProjectMembers(projectId)

  const members = (Array.isArray(data) ? data : []) as MemberRow[]
  const currentUserId = session?.user?.id
  const currentMember = members.find((m) => m.userId === currentUserId)
  const isOwner = isClient && !!owner && currentUserId === owner.id
  const canManage = isClient && (isOwner || currentMember?.role === 'admin')
  const columns = useMemberColumns(projectId, canManage)

  if (isLoading)
    return <p className="text-sm text-muted-foreground">{t('loading')}</p>

  if (isError)
    return (
      <p className="text-sm text-destructive">
        {t('error')}: {error.message}
      </p>
    )

  return (
    <div className="max-w-3xl space-y-6">
      <div className="grid gap-1 text-sm">
        <p className="text-muted-foreground">{t('owner')}</p>
        {isOwner && owner ? (
          <OwnerSelect projectId={projectId} owner={owner} />
        ) : (
          <OwnerCell owner={owner} />
        )}
      </div>
      {canManage && (
        <div className="grid gap-1 text-sm">
          <p className="text-muted-foreground">{t('addMember')}</p>
          <AddMemberCombobox projectId={projectId} members={members} />
        </div>
      )}
      <DataTable
        columns={columns}
        data={members}
        filterKey="name"
        filterPlaceholder={t('filterPlaceholder')}
        noResultsText={t('noMembers')}
        previousText={t('previous')}
        nextText={t('next')}
      />
    </div>
  )
}
