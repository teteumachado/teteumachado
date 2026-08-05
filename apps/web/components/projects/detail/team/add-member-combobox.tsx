'use client'

import * as React from 'react'
import { useTranslations } from 'next-intl'
import { toast } from 'sonner'

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@workspace/ui/components/combobox'
import { useUsers } from '@/http/get-users'
import { useAddProjectMember } from '@/http/add-project-member'
import { OwnerCell } from '@/components/projects/owner-cell'
import type { MemberRow } from './columns'

type UserOption = {
  id: string
  name: string
  email: string
  image?: string | null
}

type AddMemberComboboxProps = {
  projectId: string
  members: MemberRow[]
}

export function AddMemberCombobox({
  projectId,
  members,
}: AddMemberComboboxProps) {
  const t = useTranslations('dashboard.projects.detail.team')
  const { data: users } = useUsers()
  const { mutate, isPending } = useAddProjectMember()
  const [value, setValue] = React.useState<UserOption | null>(null)

  const memberIds = new Set(members.map((member) => member.userId))
  const options = (Array.isArray(users) ? users : []).filter(
    (user) => !memberIds.has(user.id)
  )

  const handleChange = (user: UserOption | null) => {
    if (!user) return
    mutate(
      { projectId, userId: user.id },
      {
        onSuccess: () => {
          toast.success(t('memberAdded'))
          setValue(null)
        },
        onError: (err) => {
          toast.error(err.message)
          setValue(null)
        },
      }
    )
  }

  return (
    <Combobox
      items={options}
      value={value}
      onValueChange={handleChange}
      itemToStringLabel={(user: UserOption) => user.name}
      isItemEqualToValue={(a: UserOption, b: UserOption) => a.id === b.id}
      filter={(user: UserOption, query: string) => {
        const q = query.toLowerCase()
        return (
          user.name.toLowerCase().includes(q) ||
          user.email.toLowerCase().includes(q)
        )
      }}
    >
      <ComboboxInput
        placeholder={t('addMemberPlaceholder')}
        disabled={isPending}
        className="w-full max-w-sm"
      />
      <ComboboxContent>
        <ComboboxEmpty>{t('noUsersToAdd')}</ComboboxEmpty>
        <ComboboxList>
          {(user: UserOption) => (
            <ComboboxItem key={user.id} value={user}>
              <OwnerCell
                owner={{ id: user.id, name: user.name, image: user.image ?? null }}
              />
              <span className="text-xs text-muted-foreground">
                {user.email}
              </span>
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
