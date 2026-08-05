'use client'

import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
  ComboboxTrigger,
} from '@workspace/ui/components/combobox'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@workspace/ui/components/tooltip'
import { useProjectMembers } from '@/http/get-project-members'
import { useUpdateProjectOwner } from '@/http/update-project-owner'
import { OwnerCell } from '@/components/projects/owner-cell'

type Owner = { id: string; name: string; image: string | null }

type OwnerSelectProps = {
  projectId: string
  owner: Owner
}

export function OwnerSelect({ projectId, owner }: OwnerSelectProps) {
  const t = useTranslations('dashboard.projects.detail.team')
  const { data: members } = useProjectMembers(projectId)
  const { mutate, isPending } = useUpdateProjectOwner()

  const options = (Array.isArray(members) ? members : [])
    .filter((member) => member.userId !== owner.id)
    .map((member) => member.user)

  const handleChange = (user: Owner | null) => {
    if (!user || user.id === owner.id) return
    mutate(
      { projectId, ownerId: user.id },
      {
        onSuccess: () => toast.success(t('ownerUpdated')),
        onError: (err) => toast.error(err.message),
      }
    )
  }

  return (
    <Combobox
      key={owner.id}
      items={options}
      defaultValue={owner}
      onValueChange={handleChange}
      itemToStringLabel={(user: Owner) => user.name}
      isItemEqualToValue={(a: Owner, b: Owner) => a.id === b.id}
      disabled={isPending}
    >
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger
            render={
              <ComboboxTrigger className="w-fit cursor-pointer rounded-md p-1 transition-colors hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50" />
            }
          >
            <OwnerCell owner={owner} />
          </TooltipTrigger>
          <TooltipContent>{t('transferHint')}</TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <ComboboxContent>
        <ComboboxInput
          placeholder={t('selectNewOwner')}
          showTrigger={false}
          autoFocus
        />
        <ComboboxEmpty>{t('noMembersAvailable')}</ComboboxEmpty>
        <ComboboxList>
          {(user: Owner) => (
            <ComboboxItem key={user.id} value={user}>
              <OwnerCell owner={user} />
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
