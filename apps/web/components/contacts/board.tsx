'use client'

import { useMemo } from 'react'
import { toast } from 'sonner'
import { useContacts } from '@/http/get-contacts'
import { useUpdateContact } from '@/http/update-contact'
import { StatusBadge, STATUS_LABEL } from './status-badge'
import { KanbanBoard, KanbanStatusSelect } from '@/components/kanban/board'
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
  const { data, isLoading, error, isError } = useContacts()
  const { mutate } = useUpdateContact()

  const grouped = useMemo(() => {
    const map = new Map<ContactStatus, ContactRow[]>()
    for (const col of COLUMNS) map.set(col.id, [])
    for (const row of (Array.isArray(data) ? data : []) as ContactRow[]) {
      map.get(row.status)?.push(row)
    }
    return COLUMNS.map((col) => ({
      id: col.id,
      title: <StatusBadge status={col.id} />,
      items: map.get(col.id) ?? [],
    }))
  }, [data])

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
    <KanbanBoard
      columns={grouped}
      renderCard={(contact: ContactRow) => (
        <Card
          contact={contact}
          onStatusChange={(status) => handleStatusChange(contact, status)}
        />
      )}
    />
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
