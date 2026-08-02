'use client'

import { useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { IconFolder, IconBuilding } from '@tabler/icons-react'
import { Badge } from '@workspace/ui/components/badge'
import { useContacts } from '@/http/get-contacts'
import { useProjects } from '@/http/get-projects'
import { useUpdateContact } from '@/http/update-contact'
import { StatusBadge, STATUS_LABEL } from './status-badge'
import { ContactFormDialog } from './contact-form-dialog'
import { KanbanBoard, KanbanStatusSelect } from '@/components/kanban/board'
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

const STATUS_OPTIONS = COLUMNS.map(({ id, label }) => ({
  value: id as ContactStatus,
  label,
  badge: <StatusBadge status={id} />,
}))

export const ContactsBoard = ({
  projectId,
  hideProjectFilter,
}: {
  projectId?: string
  hideProjectFilter?: boolean
} = {}) => {
  const t = useTranslations('dashboard.contacts')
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

  const handleStatusChange = (contact: ContactRow, status: ContactStatus) => {
    mutate(
      { id: contact.id, data: { status } },
      {
        onError: (err) => toast.error(err.message),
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
        <ContactFormDialog
          defaultProjectId={projectId}
          disableProjectSelect={!!projectId}
        />
      </div>
      <KanbanBoard
        columns={grouped}
        renderCard={(contact: ContactRow) => (
          <Card
            contact={contact}
            projectName={
              showProjectFilter && contact.projectId
                ? projectNameById.get(contact.projectId)
                : undefined
            }
            onStatusChange={(status) => handleStatusChange(contact, status)}
          />
        )}
      />
    </div>
  )
}

function Card({
  contact,
  projectName,
  onStatusChange,
}: {
  contact: ContactRow
  projectName?: string
  onStatusChange: (status: ContactStatus) => void
}) {
  return (
    <div className="rounded-md border bg-card p-3 text-sm shadow-xs">
      <p className="truncate font-medium">{contact.name}</p>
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
      <div className="mt-2">
        <KanbanStatusSelect
          value={contact.status}
          options={STATUS_OPTIONS}
          onChange={onStatusChange}
        />
      </div>
    </div>
  )
}
