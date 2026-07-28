'use client'

import { useTranslations } from 'next-intl'
import { useProjects } from '@/http/get-projects'
import { columns, type ProjectRow } from './columns'
import { DataTable } from './data-table'
import { CreateProjectDialog } from './create-dialog'
import { StatusBadge, STATUS_LABEL } from './status-badge'
import { PriorityBadge, PRIORITY_LABEL } from './priority-badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select'
import type { TanstackTable } from './data-table'

type FilterOption = {
  value: string
  label: string
}

type StatusFilterValue = keyof typeof STATUS_LABEL

type PriorityFilterValue = keyof typeof PRIORITY_LABEL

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

function PriorityFilterSelect<TData>({
  table,
  placeholder,
  options,
}: {
  table: TanstackTable<TData>
  placeholder: string
  options: FilterOption[]
}) {
  const columnId = 'priority'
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
            <PriorityBadge priority={value as PriorityFilterValue} />
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.value === 'all' ? (
              option.label
            ) : (
              <PriorityBadge priority={option.value as PriorityFilterValue} />
            )}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export const ProjectsList = () => {
  const t = useTranslations('dashboard.projects')
  const { data, isLoading, error, isError } = useProjects()

  if (isLoading)
    return <p className="text-sm text-muted-foreground">{t('loading')}</p>
  if (isError)
    return (
      <p className="text-sm text-destructive">
        {t('error')}: {error.message}
      </p>
    )

  const rows = (Array.isArray(data) ? data : []) as ProjectRow[]

  return (
    <DataTable
      columns={columns}
      data={rows}
      filterKey="name"
      filterPlaceholder={t('filterByName')}
      toolbarActions={<CreateProjectDialog />}
      additionalFilters={(table) => (
        <>
          <StatusFilterSelect
            table={table}
            placeholder={t('allStatuses')}
            options={buildFilterOptions(t('allStatuses'), STATUS_LABEL)}
          />
          <PriorityFilterSelect
            table={table}
            placeholder={t('allPriorities')}
            options={buildFilterOptions(t('allPriorities'), PRIORITY_LABEL)}
          />
        </>
      )}
      noResultsText={t('noProjects')}
      previousText={t('previous')}
      nextText={t('next')}
    />
  )
}
