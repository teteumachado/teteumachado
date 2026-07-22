'use client'

import { useProjects } from '@/http/get-projects'
import { columns, type ProjectRow } from './columns'
import { DataTable } from './data-table'
import { CreateProjectDialog } from './create-dialog'

export const ProjectsList = () => {
  const { data, isLoading, error, isError } = useProjects()

  if (isLoading)
    return <p className="text-sm text-muted-foreground">carregando...</p>
  if (isError)
    return <p className="text-sm text-destructive">erro: {error.message}</p>

  const rows = (Array.isArray(data) ? data : []) as ProjectRow[]

  return (
    <DataTable
      columns={columns}
      data={rows}
      filterKey="name"
      filterPlaceholder="Filtrar por nome..."
      toolbarActions={<CreateProjectDialog />}
    />
  )
}
