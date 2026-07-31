'use client'

import { IconSearch } from '@tabler/icons-react'
import { Input } from '@workspace/ui/components/input'

export function KanbanSearchInput({
  value,
  onChange,
  placeholder,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
}) {
  return (
    <div className="relative">
      <IconSearch className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
      <Input
        placeholder={placeholder}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="w-full max-w-xs min-w-[200px] pl-9"
      />
    </div>
  )
}
