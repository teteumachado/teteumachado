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
import { useRemoveProjectMember } from '@/http/remove-project-member'
import type { MemberRow } from './columns'

type RemoveMemberDialogProps = {
  projectId: string
  member: MemberRow
}

export function RemoveMemberDialog({
  projectId,
  member,
}: RemoveMemberDialogProps) {
  const t = useTranslations('dashboard.projects.detail.team')
  const [open, setOpen] = useState(false)
  const { mutate, isPending } = useRemoveProjectMember()

  const handleRemove = () => {
    mutate(
      { projectId, memberId: member.id },
      {
        onSuccess: () => {
          toast.success(t('memberRemoved'))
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
        <span className="sr-only">{t('removeMember')}</span>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t('removeConfirmTitle')}</DialogTitle>
          <DialogDescription>
            {t('removeConfirmDescription', { name: member.user.name })}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" type="button" />}>
            {t('cancel')}
          </DialogClose>
          <Button
            variant="destructive"
            onClick={handleRemove}
            disabled={isPending}
          >
            {isPending ? t('removing') : t('remove')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
