'use client'

import { useTranslations } from 'next-intl'
import { useProjects } from '@/http/get-projects'
import { columns, type ProjectRow } from './columns'
import { DataTable } from './data-table'
import { CreateProjectDialog } from './create-dialog'
import { STATUS_LABEL } from './status-badge'
import { PRIORITY_LABEL } from './priority-badge'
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

function buildFilterOptions(
  allLabel: string,
  labels: Record<string, string>
): FilterOption[] {
  return [
    { value: 'all', label: allLabel },
    ...Object.entries(labels).map(([value, label]) => ({ value, label })),
  ]
}

function FilterSelect<TData>({
  table,
  columnId,
  placeholder,
  options,
}: {
  table: TanstackTable<TData>
  columnId: string
  placeholder: string
  options: FilterOption[]
}) {
  const value = (table.getColumn(columnId)?.getFilterValue() as string) ?? 'all'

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
        <SelectValue placeholder={placeholder} />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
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
          <FilterSelect
            table={table}
            columnId="status"
            placeholder={t('allStatuses')}
            options={buildFilterOptions(t('allStatuses'), STATUS_LABEL)}
          />
          <FilterSelect
            table={table}
            columnId="priority"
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
