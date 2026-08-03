'use client'

import { useCallback, useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { IconTable, IconLayoutKanban } from '@tabler/icons-react'
import { useRouter, usePathname } from '@/i18n/navigation'
import { useContacts } from '@/http/get-contacts'
import { createColumns, type ContactRow } from '@/components/contacts/columns'
import { DataTable, type TanstackTable } from '@/components/contacts/data-table'
import { ContactFormDialog } from '@/components/contacts/contact-form-dialog'
import { ContactsBoard } from '@/components/contacts/board'
import { StatusBadge, STATUS_LABEL } from '@/components/contacts/status-badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select'
import { Button } from '@workspace/ui/components/button'
import { cn } from '@workspace/ui/lib/utils'

type FilterOption = {
  value: string
  label: string
}

type StatusFilterValue = keyof typeof STATUS_LABEL

function buildFilterOptions(
  allLabel: string,
  labels: Record<string, string>
): FilterOption[] {
  return [
    { value: 'all', label: allLabel },
    ...Object.entries(labels).map(([value, label]) => ({ value, label })),
  ]
}

function StatusFilterSelect<TData>({
  table,
  placeholder,
  options,
}: {
  table: TanstackTable<TData>
  placeholder: string
  options: FilterOption[]
}) {
  const columnId = 'status'
  const rawValue = table.getColumn(columnId)?.getFilterValue()
  const value = typeof rawValue === 'string' ? rawValue : 'all'

  return (
    <Select
      value={value}
      onValueChange={(next) => {
        table
          .getColumn(columnId)
          ?.setFilterValue(next === 'all' ? undefined : next)
      }}
    >
      <SelectTrigger className="w-44" size="sm">
        <SelectValue placeholder={placeholder}>
          {value === 'all' ? (
            placeholder
          ) : (
            <StatusBadge status={value as StatusFilterValue} />
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.value === 'all' ? (
              option.label
            ) : (
              <StatusBadge status={option.value as StatusFilterValue} />
            )}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export function ProjectContacts({ projectId }: { projectId: string }) {
  const t = useTranslations('dashboard.contacts')
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const { data, isLoading, error, isError } = useContacts()
  const view = searchParams.get('view') ?? 'kanban'

  const setView = useCallback(
    (next: string) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set('view', next)
      router.push(`${pathname}?${params.toString()}`)
    },
    [searchParams, router, pathname]
  )

  const rows = useMemo(
    () =>
      ((Array.isArray(data) ? data : []) as ContactRow[]).filter(
        (row) => row.projectId === projectId
      ),
    [data, projectId]
  )

  if (isLoading)
    return <p className="text-sm text-muted-foreground">{t('loading')}</p>
  if (isError)
    return (
      <p className="text-sm text-destructive">
        {t('error')}: {error.message}
      </p>
    )

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          className={cn(view === 'kanban' && 'bg-muted')}
          onClick={() => setView('kanban')}
        >
          <IconLayoutKanban className="size-4" />
          {t('view.board')}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className={cn(view === 'table' && 'bg-muted')}
          onClick={() => setView('table')}
        >
          <IconTable className="size-4" />
          {t('view.table')}
        </Button>
      </div>
      {view === 'table' ? (
        <DataTable
          columns={createColumns(new Map(), { hideProjectColumn: true })}
          data={rows}
          filterPlaceholder={t('filterByName')}
          toolbarActions={
            <ContactFormDialog
              defaultProjectId={projectId}
              disableProjectSelect
            />
          }
          additionalFilters={(table) => (
            <StatusFilterSelect
              table={table}
              placeholder={t('allStatuses')}
              options={buildFilterOptions(t('allStatuses'), STATUS_LABEL)}
            />
          )}
          noResultsText={t('noContacts')}
          previousText={t('previous')}
          nextText={t('next')}
        />
      ) : (
        <ContactsBoard projectId={projectId} hideProjectFilter />
      )}
    </div>
  )
}
