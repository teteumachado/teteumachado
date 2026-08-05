'use client'

import { useState } from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import { useUpdateProject } from '@/http/update-project'
import { authClient } from '@/lib/auth-client'
import { useIsClient } from '@/lib/use-is-client'
import { OwnerCell } from '../owner-cell'
import { OwnerSelect } from './team/owner-select'
import { Button } from '@workspace/ui/components/button'
import { Textarea } from '@workspace/ui/components/textarea'

type DetailProject = {
  id: string
  name: string
  description: string | null
  createdAt: string | Date
  owner?: { id: string; name: string; image: string | null } | null | undefined
  contacts: unknown[]
}

export function OverviewTab({ project }: { project: DetailProject }) {
  const t = useTranslations('dashboard.projects.detail')
  const { mutate } = useUpdateProject()
  const [description, setDescription] = useState(project.description ?? '')
  const [dirty, setDirty] = useState(false)
  const isClient = useIsClient()
  const { data: session } = authClient.useSession()
  const isOwner =
    isClient && !!project.owner && session?.user?.id === project.owner.id

  const save = () => {
    mutate(
      { id: project.id, data: { description: description || null } },
      {
        onSuccess: () => {
          setDirty(false)
          toast.success(t('descriptionSaved'))
        },
        onError: (err) =>
          toast.error(`${t('descriptionSaveError')}: ${err.message}`),
      }
    )
  }

  return (
    <div className="max-w-2xl space-y-6">
      <div className="grid gap-1 text-sm">
        <p className="text-muted-foreground">{t('owner')}</p>
        {isOwner && project.owner ? (
          <OwnerSelect projectId={project.id} owner={project.owner} />
        ) : (
          <OwnerCell owner={project.owner ?? null} />
        )}
      </div>
      <div className="grid gap-1 text-sm">
        <p className="text-muted-foreground">{t('createdAt')}</p>
        <p>{new Date(project.createdAt).toLocaleDateString()}</p>
      </div>
      <div className="space-y-2">
        <label className="text-sm font-medium">{t('descriptionLabel')}</label>
        <Textarea
          value={description}
          placeholder={t('noDescription')}
          onChange={(e) => {
            setDescription(e.target.value)
            setDirty(true)
          }}
        />
        <div className="flex justify-end">
          <Button size="sm" disabled={!dirty} onClick={save}>
            {t('saveDescription')}
          </Button>
        </div>
      </div>
    </div>
  )
}
