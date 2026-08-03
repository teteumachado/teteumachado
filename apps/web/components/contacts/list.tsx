'use client'

import { useCallback } from 'react'
import { useTranslations } from 'next-intl'
import { useSearchParams } from 'next/navigation'
import { useRouter, usePathname } from '@/i18n/navigation'
import { IconTable, IconLayoutKanban } from '@tabler/icons-react'
import { useContacts } from '@/http/get-contacts'
import { useProjects } from '@/http/get-projects'
import { createColumns, type ContactRow } from './columns'
import { DataTable, type TanstackTable } from './data-table'
import { ContactFormDialog } from './contact-form-dialog'
import { ContactsBoard } from './board'
import { StatusBadge, STATUS_LABEL } from './status-badge'
import { ProjectFilterSelect } from './project-filter-select'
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

export const ContactsList = () => {
  const t = useTranslations('dashboard.contacts')
  const searchParams = useSearchParams()
  const router = useRouter()
  const pathname = usePathname()
  const { data, isLoading, error, isError } = useContacts()
  const { data: projectsData } = useProjects()
  const view = searchParams.get('view') ?? 'kanban'

  const setView = useCallback(
    (next: string) => {
      const params = new URLSearchParams(searchParams.toString())
      params.set('view', next)
      router.push(`${pathname}?${params.toString()}`)
    },
    [searchParams, router, pathname]
  )

  if (isLoading)
    return <p className="text-sm text-muted-foreground">{t('loading')}</p>
  if (isError)
    return (
      <p className="text-sm text-destructive">
        {t('error')}: {error.message}
      </p>
    )

  const rows = (Array.isArray(data) ? data : []) as ContactRow[]
  const projects = (Array.isArray(projectsData) ? projectsData : []) as {
    id: string
    name: string
  }[]
  const projectNameById = new Map(
    projects.map((project) => [project.id, project.name])
  )
  const projectOptions = [
    { value: 'all', label: t('allProjects') },
    ...projects.map((project) => ({ value: project.id, label: project.name })),
  ]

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
          columns={createColumns(projectNameById)}
          data={rows}
          filterPlaceholder={t('filterByName')}
          toolbarActions={<ContactFormDialog />}
          additionalFilters={(table) => {
            const rawProject = table.getColumn('projectId')?.getFilterValue()
            const projectValue =
              typeof rawProject === 'string' ? rawProject : 'all'
            return (
              <>
                <StatusFilterSelect
                  table={table}
                  placeholder={t('allStatuses')}
                  options={buildFilterOptions(t('allStatuses'), STATUS_LABEL)}
                />
                <ProjectFilterSelect
                  value={projectValue}
                  onChange={(next) =>
                    table
                      .getColumn('projectId')
                      ?.setFilterValue(next === 'all' ? undefined : next)
                  }
                  placeholder={t('allProjects')}
                  emptyText={t('noProjects')}
                  options={projectOptions}
                />
              </>
            )
          }}
          noResultsText={t('noContacts')}
          previousText={t('previous')}
          nextText={t('next')}
        />
      ) : (
        <ContactsBoard />
      )}
    </div>
  )
}
