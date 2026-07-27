'use client'

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from '@workspace/ui/components/avatar'

type OwnerCellProps = {
  owner: { id: string; name: string; image: string | null } | null
}

export function OwnerCell({ owner }: OwnerCellProps) {
  if (!owner) {
    return <span className="text-muted-foreground">—</span>
  }

  const initials = owner.name
    .split(' ')
    .map((part) => part[0])
    .slice(0, 2)
    .join('')
    .toUpperCase()

  return (
    <div className="flex items-center gap-2">
      <Avatar size="sm">
        {owner.image && <AvatarImage src={owner.image} alt={owner.name} />}
        <AvatarFallback>{initials || '—'}</AvatarFallback>
      </Avatar>
      <span className="text-sm">{owner.name}</span>
    </div>
  )
}
