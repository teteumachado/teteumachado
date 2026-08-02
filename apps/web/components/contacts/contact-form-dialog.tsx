'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { IconPencil, IconPlus } from '@tabler/icons-react'
import { toast } from 'sonner'

import { Button } from '@workspace/ui/components/button'
import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogClose,
  DialogTitle,
  DialogFooter,
  DialogHeader,
} from '@workspace/ui/components/dialog'
import {
  Field,
  FieldLabel,
  FieldGroup,
  FieldError,
} from '@workspace/ui/components/field'
import { Input } from '@workspace/ui/components/input'
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
} from '@workspace/ui/components/select'
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@workspace/ui/components/combobox'
import { useCreateContact } from '@/http/create-contact'
import { useUpdateContact } from '@/http/update-contact'
import { useProjects } from '@/http/get-projects'
import { StatusBadge, STATUS_LABEL } from './status-badge'
import type { ContactRow } from './columns'

type ContactStatus = keyof typeof STATUS_LABEL

type ContactFormDialogProps = {
  contact?: ContactRow
  defaultProjectId?: string
  disableProjectSelect?: boolean
}

export const ContactFormDialog = ({
  contact,
  defaultProjectId,
  disableProjectSelect,
}: ContactFormDialogProps) => {
  const t = useTranslations('dashboard.contacts.form')
  const isEditing = !!contact

  const initialProjectId = isEditing
    ? (contact.projectId ?? '')
    : (defaultProjectId ?? '')

  const [open, setOpen] = useState(false)
  const [name, setName] = useState(contact?.name ?? '')
  const [email, setEmail] = useState(contact?.email ?? '')
  const [phone, setPhone] = useState(contact?.phone ?? '')
  const [company, setCompany] = useState(contact?.company ?? '')
  const [source, setSource] = useState(contact?.source ?? '')
  const [notes, setNotes] = useState(contact?.notes ?? '')
  const [status, setStatus] = useState<ContactStatus>(contact?.status ?? 'new')
  const [projectId, setProjectId] = useState(initialProjectId)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const { data: projects = [] } = useProjects()
  const selectedProject = projects.find((p) => p.id === projectId) ?? null

  const createContact = useCreateContact()
  const updateContact = useUpdateContact()
  const isPending = createContact.isPending || updateContact.isPending

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    const validationErrors: Record<string, string> = {}
    if (!name || name.length < 2) validationErrors.name = t('nameMin')
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      validationErrors.email = t('emailInvalid')

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    const payload = {
      name,
      email: email || null,
      phone: phone || null,
      company: company || null,
      source: source || null,
      notes: notes || null,
      status,
      projectId: projectId || null,
    }

    const onSuccess = () => {
      toast.success(isEditing ? t('updated') : t('created'))
      setOpen(false)
      if (!isEditing) {
        setName('')
        setEmail('')
        setPhone('')
        setCompany('')
        setSource('')
        setNotes('')
        setStatus('new')
        setProjectId(initialProjectId)
      }
    }
    const onError = (err: Error) => toast.error(err.message)

    if (isEditing) {
      updateContact.mutate(
        { id: contact.id, data: payload },
        { onSuccess, onError }
      )
    } else {
      createContact.mutate(payload, { onSuccess, onError })
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {isEditing ? (
        <DialogTrigger render={<Button variant="ghost" size="icon-sm" />}>
          <IconPencil className="size-4" />
          <span className="sr-only">{t('editTitle')}</span>
        </DialogTrigger>
      ) : (
        <DialogTrigger render={<Button />}>
          <IconPlus data-icon="inline-start" />
          {t('newContact')}
        </DialogTrigger>
      )}
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {isEditing ? t('editTitle') : t('newContact')}
            </DialogTitle>
          </DialogHeader>
          <FieldGroup className="p-4">
            <Field>
              <FieldLabel htmlFor="contact-name">{t('name')}</FieldLabel>
              <Input
                id="contact-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={t('namePlaceholder')}
                aria-invalid={!!errors.name}
              />
              {errors.name && (
                <FieldError errors={[{ message: errors.name }]} />
              )}
            </Field>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="contact-email">{t('email')}</FieldLabel>
                <Input
                  id="contact-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('emailPlaceholder')}
                  aria-invalid={!!errors.email}
                />
                {errors.email && (
                  <FieldError errors={[{ message: errors.email }]} />
                )}
              </Field>
              <Field>
                <FieldLabel htmlFor="contact-phone">{t('phone')}</FieldLabel>
                <Input
                  id="contact-phone"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={t('phonePlaceholder')}
                />
              </Field>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="contact-company">
                  {t('company')}
                </FieldLabel>
                <Input
                  id="contact-company"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder={t('companyPlaceholder')}
                />
              </Field>
              <Field>
                <FieldLabel htmlFor="contact-source">{t('source')}</FieldLabel>
                <Input
                  id="contact-source"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                  placeholder={t('sourcePlaceholder')}
                />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="contact-status">{t('status')}</FieldLabel>
              <Select
                value={status}
                onValueChange={(value) => {
                  if (value) setStatus(value as ContactStatus)
                }}
              >
                <SelectTrigger className="w-full">
                  <StatusBadge status={status} />
                </SelectTrigger>
                <SelectContent>
                  {(Object.keys(STATUS_LABEL) as Array<ContactStatus>).map(
                    (key) => (
                      <SelectItem key={key} value={key}>
                        <StatusBadge status={key} />
                      </SelectItem>
                    )
                  )}
                </SelectContent>
              </Select>
            </Field>
            <Field data-disabled={disableProjectSelect}>
              <FieldLabel htmlFor="contact-project">{t('project')}</FieldLabel>
              <Combobox
                items={projects}
                value={selectedProject}
                onValueChange={(project) => setProjectId(project?.id ?? '')}
                itemToStringLabel={(project) => project.name}
                itemToStringValue={(project) => project.name}
              >
                <ComboboxInput
                  id="contact-project"
                  placeholder={t('projectPlaceholder')}
                  disabled={disableProjectSelect}
                />
                <ComboboxContent>
                  <ComboboxEmpty>{t('noProject')}</ComboboxEmpty>
                  <ComboboxList>
                    {(project) => (
                      <ComboboxItem key={project.id} value={project}>
                        {project.name}
                      </ComboboxItem>
                    )}
                  </ComboboxList>
                </ComboboxContent>
              </Combobox>
            </Field>
            <Field>
              <FieldLabel htmlFor="contact-notes">{t('notes')}</FieldLabel>
              <Input
                id="contact-notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder={t('notesPlaceholder')}
              />
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" type="button" />}>
              {t('cancel')}
            </DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? t('saving') : isEditing ? t('save') : t('create')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
