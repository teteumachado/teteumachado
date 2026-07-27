'use client'

import { useState } from 'react'
import { IconPlus } from '@tabler/icons-react'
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
import { useCreateProject } from '@/http/create-project'
import { StatusBadge, STATUS_LABEL } from './status-badge'
import { PriorityBadge, PRIORITY_LABEL } from './priority-badge'

export const CreateProjectDialog = () => {
  const [open, setOpen] = useState(false)
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<
    'backlog' | 'planned' | 'in_progress' | 'completed' | 'canceled'
  >('backlog')
  const [priority, setPriority] = useState<
    'urgent' | 'high' | 'medium' | 'low'
  >('medium')
  const [errors, setErrors] = useState<Record<string, string>>({})

  const { mutate, isPending } = useCreateProject()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    const validationErrors: Record<string, string> = {}
    if (!name || name.length < 3)
      validationErrors.name = 'Mínimo de 3 caracteres'
    if (description.length > 500)
      validationErrors.description = 'Máximo de 500 caracteres'

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    mutate(
      { name, description: description || null, status, priority },
      {
        onSuccess: () => {
          toast.success('Projeto criado com sucesso')
          setOpen(false)
          setName('')
          setDescription('')
          setStatus('backlog')
          setPriority('medium')
        },
        onError: (err) => {
          toast.error(err.message)
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button />}>
        <IconPlus data-icon="inline-start" />
        Novo Projeto
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>Novo Projeto</DialogTitle>
          </DialogHeader>
          <FieldGroup className="p-4">
            <Field>
              <FieldLabel htmlFor="name">Nome</FieldLabel>
              <Input
                id="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Nome do projeto"
                aria-invalid={!!errors.name}
              />
              {errors.name && (
                <FieldError errors={[{ message: errors.name }]} />
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="description">Descrição</FieldLabel>
              <Input
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descrição opcional"
                aria-invalid={!!errors.description}
              />
              {errors.description && (
                <FieldError errors={[{ message: errors.description }]} />
              )}
            </Field>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="status">Status</FieldLabel>
                <Select
                  value={status}
                  onValueChange={(value) => {
                    if (value)
                      setStatus(
                        value as
                          | 'backlog'
                          | 'planned'
                          | 'in_progress'
                          | 'completed'
                          | 'canceled'
                      )
                  }}
                >
                  <SelectTrigger className="w-full">
                    <StatusBadge status={status} />
                  </SelectTrigger>
                  <SelectContent>
                    {(
                      Object.keys(STATUS_LABEL) as Array<
                        keyof typeof STATUS_LABEL
                      >
                    ).map((key) => (
                      <SelectItem key={key} value={key}>
                        <StatusBadge status={key} />
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="priority">Prioridade</FieldLabel>
                <Select
                  value={priority}
                  onValueChange={(value) => {
                    if (value)
                      setPriority(value as 'urgent' | 'high' | 'medium' | 'low')
                  }}
                >
                  <SelectTrigger className="w-full">
                    <PriorityBadge priority={priority} />
                  </SelectTrigger>
                  <SelectContent>
                    {(
                      Object.keys(PRIORITY_LABEL) as Array<
                        keyof typeof PRIORITY_LABEL
                      >
                    ).map((key) => (
                      <SelectItem key={key} value={key}>
                        <PriorityBadge priority={key} />
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
            </div>
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancelar
            </DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? 'Criando...' : 'Criar'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
