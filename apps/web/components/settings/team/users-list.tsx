'use client'

import { useTranslations } from 'next-intl'
import { useUsers } from '@/http/get-users'
import { DataTable } from './data-table'
import { useColumns, type UserRow } from './columns'

export function UsersList() {
  const t = useTranslations('settings.team')
  const { data, isLoading, error, isError } = useUsers()
  const columns = useColumns()

  if (isLoading)
    return <p className="text-sm text-muted-foreground">{t('loading')}</p>

  if (isError)
    return (
      <p className="text-sm text-destructive">
        {t('error')}: {error.message}
      </p>
    )

  const rows = (Array.isArray(data) ? data : []) as UserRow[]

  return (
    <DataTable
      columns={columns}
      data={rows}
      filterKey="name"
      filterPlaceholder={t('filterPlaceholder')}
      emptyMessage={t('noUsers')}
      previousLabel={t('previous')}
      nextLabel={t('next')}
    />
  )
}
