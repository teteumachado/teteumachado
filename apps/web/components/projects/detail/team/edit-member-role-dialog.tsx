'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { IconPencil } from '@tabler/icons-react'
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
  DialogDescription,
} from '@workspace/ui/components/dialog'
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from '@workspace/ui/components/select'
import { Field, FieldLabel, FieldGroup } from '@workspace/ui/components/field'
import { useUpdateProjectMemberRole } from '@/http/update-project-member-role'
import { ProjectRoleBadge, type ProjectMemberRole } from './role-badge'
import type { MemberRow } from './columns'

type EditMemberRoleDialogProps = {
  projectId: string
  member: MemberRow
}

const EDITABLE_ROLES: ProjectMemberRole[] = ['admin', 'editor', 'viewer']

export function EditMemberRoleDialog({
  projectId,
  member,
}: EditMemberRoleDialogProps) {
  const t = useTranslations('dashboard.projects.detail.team')
  const [open, setOpen] = useState(false)
  const [role, setRole] = useState<ProjectMemberRole>(member.role)
  const { mutate, isPending } = useUpdateProjectMemberRole()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    mutate(
      { projectId, memberId: member.id, role },
      {
        onSuccess: () => {
          toast.success(t('roleUpdated'))
          setOpen(false)
        },
        onError: (err) => {
          toast.error(err.message)
        },
      }
    )
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="ghost" size="icon-sm" />}>
        <IconPencil className="size-4" />
        <span className="sr-only">{t('editRole')}</span>
      </DialogTrigger>
      <DialogContent>
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{t('editRole')}</DialogTitle>
            <DialogDescription>
              {t('editRoleDescription', { name: member.user.name })}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="p-4">
            <Field>
              <FieldLabel htmlFor="role">{t('role')}</FieldLabel>
              <Select
                value={role}
                onValueChange={(value) => {
                  if (value) setRole(value as ProjectMemberRole)
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    <ProjectRoleBadge role={role} />
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {EDITABLE_ROLES.map((key) => (
                    <SelectItem key={key} value={key}>
                      <ProjectRoleBadge role={key} />
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </FieldGroup>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" type="button" />}>
              {t('cancel')}
            </DialogClose>
            <Button type="submit" disabled={isPending}>
              {isPending ? t('saving') : t('save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
