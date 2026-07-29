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
import { useDeleteContact } from '@/http/delete-contact'
import type { ContactRow } from './columns'

type DeleteContactDialogProps = {
  contact: ContactRow
}

export function DeleteContactDialog({ contact }: DeleteContactDialogProps) {
  const t = useTranslations('dashboard.contacts.delete')
  const [open, setOpen] = useState(false)
  const { mutate, isPending } = useDeleteContact()

  const handleDelete = () => {
    mutate(contact.id, {
      onSuccess: () => {
        toast.success(t('deleted'))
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
        <span className="sr-only">{t('title')}</span>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('title')}</DialogTitle>
          <DialogDescription>
            {t('description', { name: contact.name })}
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
