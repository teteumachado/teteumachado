'use client'

import { useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { IconFolder, IconBuilding } from '@tabler/icons-react'
import { Badge } from '@workspace/ui/components/badge'
import { useContacts } from '@/http/get-contacts'
import { useProjects } from '@/http/get-projects'
import { useUpdateContact } from '@/http/update-contact'
import { StatusBadge, STATUS_LABEL } from './status-badge'
import { ContactFormDialog } from './contact-form-dialog'
import { DeleteContactDialog } from './delete-contact-dialog'
import { KanbanBoard } from '@/components/kanban/board'
import { KanbanSearchInput } from '@/components/kanban/search-input'
import { ProjectFilterSelect } from './project-filter-select'
import type { ContactRow } from './columns'

type ContactStatus = keyof typeof STATUS_LABEL

const COLUMNS: { id: ContactStatus; label: string }[] = [
  { id: 'new', label: 'Novo' },
  { id: 'contacted', label: 'Contatado' },
  { id: 'qualified', label: 'Qualificado' },
  { id: 'converted', label: 'Convertido' },
  { id: 'lost', label: 'Perdido' },
]

export const ContactsBoard = ({
  projectId,
  hideProjectFilter,
  canEdit = true,
}: {
  projectId?: string
  hideProjectFilter?: boolean
  canEdit?: boolean
} = {}) => {
  const t = useTranslations('dashboard.contacts')
  const queryClient = useQueryClient()
  const { data, isLoading, error, isError } = useContacts()
  const { data: projectsData } = useProjects()
  const { mutate } = useUpdateContact()
  const [search, setSearch] = useState('')
  const [projectFilter, setProjectFilter] = useState(projectId ?? 'all')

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

  const effectiveProjectFilter = projectId ?? projectFilter
  const showProjectFilter = !projectId && !hideProjectFilter

  const grouped = useMemo(() => {
    const query = search.trim().toLowerCase()
    const rows = (Array.isArray(data) ? data : []) as ContactRow[]
    const filtered = rows.filter((row) => {
      if (
        effectiveProjectFilter !== 'all' &&
        row.projectId !== effectiveProjectFilter
      ) {
        return false
      }
      if (!query) return true
      return [row.name, row.email, row.company].some((field) =>
        (field ?? '').toLowerCase().includes(query)
      )
    })

    const map = new Map<ContactStatus, ContactRow[]>()
    for (const col of COLUMNS) map.set(col.id, [])
    for (const row of filtered) {
      map.get(row.status)?.push(row)
    }
    return COLUMNS.map((col) => ({
      id: col.id,
      title: <StatusBadge status={col.id} />,
      items: map.get(col.id) ?? [],
    }))
  }, [data, search, effectiveProjectFilter])

  const handleMoveItem = (contactId: string, status: string) => {
    const previous = queryClient.getQueryData<ContactRow[]>(['contacts'])
    queryClient.setQueryData<ContactRow[]>(['contacts'], (rows) =>
      rows?.map((row) =>
        row.id === contactId ? { ...row, status: status as ContactStatus } : row
      )
    )
    mutate(
      { id: contactId, data: { status: status as ContactStatus } },
      {
        onError: (err) => {
          queryClient.setQueryData(['contacts'], previous)
          toast.error(err.message)
        },
      }
    )
  }

  if (isLoading)
    return <p className="text-sm text-muted-foreground">carregando...</p>
  if (isError)
    return <p className="text-sm text-destructive">erro: {error.message}</p>

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <KanbanSearchInput
          value={search}
          onChange={setSearch}
          placeholder={t('filterByName')}
        />
        {showProjectFilter && (
          <ProjectFilterSelect
            value={projectFilter}
            onChange={setProjectFilter}
            placeholder={t('allProjects')}
            emptyText={t('noProjects')}
            options={projectOptions}
          />
        )}
        <div className="flex-1" />
        {canEdit && (
          <ContactFormDialog
            defaultProjectId={projectId}
            disableProjectSelect={!!projectId}
          />
        )}
      </div>
      <KanbanBoard
        columns={grouped}
        getItemId={(contact: ContactRow) => contact.id}
        onMoveItem={handleMoveItem}
        isItemDraggable={canEdit ? undefined : () => false}
        renderCard={(contact: ContactRow) => (
          <Card
            contact={contact}
            canEdit={canEdit}
            projectName={
              showProjectFilter && contact.projectId
                ? projectNameById.get(contact.projectId)
                : undefined
            }
          />
        )}
      />
    </div>
  )
}

function Card({
  contact,
  projectName,
  canEdit,
}: {
  contact: ContactRow
  projectName?: string
  canEdit?: boolean
}) {
  return (
    <div className="rounded-md border bg-card p-3 text-sm shadow-xs">
      <div className="flex items-start justify-between gap-2">
        <p className="truncate font-medium">{contact.name}</p>
        {canEdit && (
          <div className="flex shrink-0 items-center gap-1">
            <ContactFormDialog contact={contact} />
            <DeleteContactDialog contact={contact} />
          </div>
        )}
      </div>
      {projectName && (
        <div className="mt-1">
          <Badge
            variant="outline"
            className="gap-1 border-border/60 bg-muted/50 text-muted-foreground"
          >
            <IconFolder className="size-3" data-icon="inline-start" />
            {projectName}
          </Badge>
        </div>
      )}
      {contact.company && (
        <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
          <IconBuilding className="size-3 shrink-0" />
          {contact.company}
        </p>
      )}
      {contact.email && (
        <p className="truncate text-xs text-muted-foreground">
          {contact.email}
        </p>
      )}
      {contact.phone && (
        <p className="truncate text-xs text-muted-foreground">
          {contact.phone}
        </p>
      )}
    </div>
  )
}
