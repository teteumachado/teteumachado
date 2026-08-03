'use client'

import { useEffect, useState } from 'react'
import { useTranslations } from 'next-intl'
import { IconPlus, IconTrash } from '@tabler/icons-react'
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
  SelectValue,
} from '@workspace/ui/components/select'
import { useProjects } from '@/http/get-projects'
import { useProjectMembers } from '@/http/get-project-members'
import { useCreateTask } from '@/http/create-task'
import { useUpdateTask } from '@/http/update-task'
import { useDeleteTask } from '@/http/delete-task'
import { TaskStatusBadge, TASK_STATUS_LABEL } from './status-badge'
import { TaskTypeBadge, TASK_TYPE_LABEL } from './type-badge'
import { PriorityBadge, PRIORITY_LABEL } from '../projects/priority-badge'
import type { TaskRow, TaskStatus, TaskPriority, TaskType } from './types'

type TaskDialogProps = {
  projectId?: string
  task?: TaskRow
  open?: boolean
  onOpenChange?: (open: boolean) => void
}

const toDateInput = (value: string | Date | null | undefined) => {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  return date.toISOString().slice(0, 10)
}

export const TaskDialog = ({
  projectId,
  task,
  open: controlledOpen,
  onOpenChange,
}: TaskDialogProps) => {
  const t = useTranslations('dashboard.tasks')
  const [internalOpen, setInternalOpen] = useState(false)
  const open = controlledOpen ?? internalOpen
  const setOpen = onOpenChange ?? setInternalOpen

  const isEdit = !!task

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [selectedProjectId, setSelectedProjectId] = useState(projectId ?? '')
  const [status, setStatus] = useState<TaskStatus>('todo')
  const [priority, setPriority] = useState<TaskPriority>('medium')
  const [type, setType] = useState<TaskType>('task')
  const [dueDate, setDueDate] = useState('')
  const [assigneeId, setAssigneeId] = useState<string>('none')
  const [errors, setErrors] = useState<Record<string, string>>({})

  useEffect(() => {
    if (!open) return
    setTitle(task?.title ?? '')
    setDescription(task?.description ?? '')
    setSelectedProjectId(task?.projectId ?? projectId ?? '')
    setStatus(task?.status ?? 'todo')
    setPriority(task?.priority ?? 'medium')
    setType(task?.type ?? 'task')
    setDueDate(toDateInput(task?.dueDate))
    setAssigneeId(task?.assigneeId ?? 'none')
    setErrors({})
  }, [open, task, projectId])

  const { data: projects } = useProjects()
  const { data: members } = useProjectMembers(selectedProjectId || null)
  const { mutate: createTask, isPending: isCreating } = useCreateTask()
  const { mutate: updateTask, isPending: isUpdating } = useUpdateTask()
  const { mutate: deleteTask, isPending: isDeleting } = useDeleteTask()

  const isPending = isCreating || isUpdating || isDeleting

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    setErrors({})

    const validationErrors: Record<string, string> = {}
    if (title.trim().length < 2) validationErrors.title = t('form.titleMin')
    if (!selectedProjectId) validationErrors.project = t('form.projectRequired')

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors)
      return
    }

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      status,
      priority,
      type,
      dueDate: dueDate || null,
      assigneeId: assigneeId === 'none' ? null : assigneeId,
    }

    if (isEdit) {
      updateTask(
        { id: task.id, data: payload },
        {
          onSuccess: () => {
            toast.success(t('updated'))
            setOpen(false)
          },
          onError: (err) => toast.error(err.message),
        }
      )
    } else {
      createTask(
        { ...payload, projectId: selectedProjectId },
        {
          onSuccess: () => {
            toast.success(t('created'))
            setOpen(false)
          },
          onError: (err) => toast.error(err.message),
        }
      )
    }
  }

  const handleDelete = () => {
    if (!task) return
    deleteTask(task.id, {
      onSuccess: () => {
        toast.success(t('deleted'))
        setOpen(false)
      },
      onError: (err) => toast.error(err.message),
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {!isEdit && (
        <DialogTrigger render={<Button />}>
          <IconPlus data-icon="inline-start" />
          {t('form.newTask')}
        </DialogTrigger>
      )}
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>
              {isEdit ? t('form.editTitle') : t('form.newTask')}
            </DialogTitle>
          </DialogHeader>
          <FieldGroup className="p-4">
            <Field>
              <FieldLabel htmlFor="task-title">{t('form.title')}</FieldLabel>
              <Input
                id="task-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={t('form.titlePlaceholder')}
                aria-invalid={!!errors.title}
              />
              {errors.title && (
                <FieldError errors={[{ message: errors.title }]} />
              )}
            </Field>
            <Field>
              <FieldLabel htmlFor="task-description">
                {t('form.description')}
              </FieldLabel>
              <Input
                id="task-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder={t('form.descriptionPlaceholder')}
              />
            </Field>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="task-project">
                  {t('form.project')}
                </FieldLabel>
                <Select
                  value={selectedProjectId}
                  onValueChange={(value) => {
                    if (value) {
                      setSelectedProjectId(value)
                      setAssigneeId('none')
                    }
                  }}
                  disabled={isEdit || !!projectId}
                >
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={t('form.projectPlaceholder')} />
                  </SelectTrigger>
                  <SelectContent>
                    {(projects ?? []).map((project) => (
                      <SelectItem key={project.id} value={project.id}>
                        {project.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.project && (
                  <FieldError errors={[{ message: errors.project }]} />
                )}
              </Field>
              <Field>
                <FieldLabel htmlFor="task-assignee">
                  {t('form.assignee')}
                </FieldLabel>
                <Select
                  value={assigneeId}
                  onValueChange={(value) => {
                    if (value) setAssigneeId(value)
                  }}
                >
                  <SelectTrigger className="w-full">
                    {assigneeId === 'none'
                      ? null
                      : (members ?? []).find(
                          (member) => member.userId === assigneeId
                        )?.user.name}
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">{t('form.noAssignee')}</SelectItem>
                    {(members ?? []).map((member) => (
                      <SelectItem key={member.userId} value={member.userId}>
                        {member.user.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="task-status">{t('form.status')}</FieldLabel>
                <Select
                  value={status}
                  onValueChange={(value) => {
                    if (value) setStatus(value as TaskStatus)
                  }}
                >
                  <SelectTrigger className="w-full">
                    <TaskStatusBadge status={status} />
                  </SelectTrigger>
                  <SelectContent>
                    {(
                      Object.keys(TASK_STATUS_LABEL) as Array<
                        keyof typeof TASK_STATUS_LABEL
                      >
                    ).map((key) => (
                      <SelectItem key={key} value={key}>
                        <TaskStatusBadge status={key} />
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="task-priority">
                  {t('form.priority')}
                </FieldLabel>
                <Select
                  value={priority}
                  onValueChange={(value) => {
                    if (value) setPriority(value as TaskPriority)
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
              <Field>
                <FieldLabel htmlFor="task-type">{t('form.type')}</FieldLabel>
                <Select
                  value={type}
                  onValueChange={(value) => {
                    if (value) setType(value as TaskType)
                  }}
                >
                  <SelectTrigger className="w-full">
                    <TaskTypeBadge type={type} />
                  </SelectTrigger>
                  <SelectContent>
                    {(
                      Object.keys(TASK_TYPE_LABEL) as Array<
                        keyof typeof TASK_TYPE_LABEL
                      >
                    ).map((key) => (
                      <SelectItem key={key} value={key}>
                        <TaskTypeBadge type={key} />
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Field>
              <Field>
                <FieldLabel htmlFor="task-due-date">
                  {t('form.dueDate')}
                </FieldLabel>
                <Input
                  id="task-due-date"
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                />
              </Field>
            </div>
          </FieldGroup>
          <DialogFooter>
            {isEdit && (
              <Button
                type="button"
                variant="destructive"
                onClick={handleDelete}
                disabled={isPending}
                className="mr-auto"
              >
                <IconTrash data-icon="inline-start" />
                {t('form.delete')}
              </Button>
            )}
            <DialogClose render={<Button variant="outline" />}>
              {t('form.cancel')}
            </DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? t('form.saving') : t('form.save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
