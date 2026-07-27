'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { IconTrash } from '@tabler/icons-react'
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
import { useDeleteUser } from '@/http/delete-user'
import type { UserRow } from './columns'

type DeleteUserDialogProps = {
  user: UserRow
}

export function DeleteUserDialog({ user }: DeleteUserDialogProps) {
  const t = useTranslations('settings.team')
  const [open, setOpen] = useState(false)
  const { mutate, isPending } = useDeleteUser()

  const handleDelete = () => {
    mutate(user.id, {
      onSuccess: () => {
        toast.success(t('userDeleted'))
        setOpen(false)
      },
      onError: (err) => {
        toast.error(err.message)
      },
    })
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger
        render={
          <Button
            variant="ghost"
            size="icon-sm"
            className="text-destructive hover:text-destructive"
          />
        }
      >
        <IconTrash className="size-4" />
        <span className="sr-only">{t('deleteUser')}</span>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('deleteConfirmTitle')}</DialogTitle>
          <DialogDescription>
            {t('deleteConfirmDescription', {
              name: user.name,
              email: user.email,
            })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" type="button" />}>
            {t('cancel')}
          </DialogClose>
          <Button
            variant="destructive"
            onClick={handleDelete}
            disabled={isPending}
          >
            {isPending ? t('removing') : t('remove')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
