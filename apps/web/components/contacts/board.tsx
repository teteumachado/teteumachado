'use client'

import { useMemo, useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'
import { useContacts } from '@/http/get-contacts'
import { useUpdateContact } from '@/http/update-contact'
import { StatusBadge, STATUS_LABEL } from './status-badge'
import { ContactFormDialog } from './contact-form-dialog'
import { KanbanBoard, KanbanStatusSelect } from '@/components/kanban/board'
import { KanbanSearchInput } from '@/components/kanban/search-input'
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

export const ContactsBoard = () => {
  const t = useTranslations('dashboard.contacts')
  const { data, isLoading, error, isError } = useContacts()
  const { mutate } = useUpdateContact()
  const [search, setSearch] = useState('')

  const grouped = useMemo(() => {
    const query = search.trim().toLowerCase()
    const rows = (Array.isArray(data) ? data : []) as ContactRow[]
    const filtered = query
      ? rows.filter((row) =>
          [row.name, row.email, row.company].some((field) =>
            (field ?? '').toLowerCase().includes(query)
          )
        )
      : rows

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
  }, [data, search])

  const handleStatusChange = (contact: ContactRow, status: ContactStatus) => {
    mutate(
      { id: contact.id, data: { status } },
      {
        onError: (err) => toast.error(err.message),
      },
    )
  }

  if (isLoading)
    return <p className="text-sm text-muted-foreground">carregando...</p>
  if (isError)
    return (
      <p className="text-sm text-destructive">erro: {error.message}</p>
    )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-4">
        <KanbanSearchInput
          value={search}
          onChange={setSearch}
          placeholder={t('filterByName')}
        />
        <div className="flex-1" />
        <ContactFormDialog />
      </div>
      <KanbanBoard
        columns={grouped}
        renderCard={(contact: ContactRow) => (
          <Card
            contact={contact}
            onStatusChange={(status) => handleStatusChange(contact, status)}
          />
        )}
      />
    </div>
  )
}

function Card({
  contact,
  onStatusChange,
}: {
  contact: ContactRow
  onStatusChange: (status: ContactStatus) => void
}) {
  return (
    <div className="rounded-md border bg-card p-3 text-sm shadow-xs">
      <p className="font-medium truncate">{contact.name}</p>
      {contact.company && (
        <p className="text-xs text-muted-foreground truncate">
          {contact.company}
        </p>
      )}
      {contact.email && (
        <p className="text-xs text-muted-foreground truncate">
          {contact.email}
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
