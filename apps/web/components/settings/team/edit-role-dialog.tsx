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
import { useUpdateUserRole } from '@/http/update-user-role'
import { RoleBadge } from './role-badge'
import type { UserRow } from './columns'

type EditRoleDialogProps = {
  user: UserRow
}

export function EditRoleDialog({ user }: EditRoleDialogProps) {
  const t = useTranslations('settings.team')
  const [open, setOpen] = useState(false)
  const [role, setRole] = useState<UserRow['systemRole']>(user.systemRole)
  const { mutate, isPending } = useUpdateUserRole()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    mutate(
      { userId: user.id, role },
      {
        onSuccess: () => {
          toast.success(t('roleUpdated'))
          setOpen(false)
        },
        onError: () => {
          toast.error(t('roleUpdateError'))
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
              {t('editRoleDescription', { name: user.name })}
            </DialogDescription>
          </DialogHeader>
          <FieldGroup className="p-4">
            <Field>
              <FieldLabel htmlFor="role">{t('role')}</FieldLabel>
              <Select
                value={role}
                onValueChange={(value) => {
                  if (value) setRole(value as UserRow['systemRole'])
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue>
                    <RoleBadge role={role} />
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {(['OWNER', 'ADMIN', 'USER'] as UserRow['systemRole'][]).map(
                    (key) => (
                      <SelectItem key={key} value={key}>
                        <RoleBadge role={key} />
                      </SelectItem>
                    )
                  )}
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
