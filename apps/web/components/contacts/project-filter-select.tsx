'use client'

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from '@workspace/ui/components/combobox'

export type ProjectFilterOption = {
  value: string
  label: string
}

export function ProjectFilterSelect({
  value,
  onChange,
  placeholder,
  emptyText,
  options,
}: {
  value: string
  onChange: (value: string) => void
  placeholder: string
  emptyText?: string
  options: ProjectFilterOption[]
}) {
  const projectOptions = options.filter((option) => option.value !== 'all')
  const selected =
    value === 'all'
      ? null
      : (projectOptions.find((option) => option.value === value) ?? null)

  return (
    <Combobox
      items={projectOptions}
      value={selected}
      onValueChange={(next) => {
        onChange(next ? next.value : 'all')
      }}
      itemToStringValue={(option) => option.label}
    >
      <ComboboxInput
        className="h-7 w-44"
        placeholder={placeholder}
        showClear={selected != null}
      />
      <ComboboxContent>
        <ComboboxEmpty>{emptyText}</ComboboxEmpty>
        <ComboboxList>
          {(option) => (
            <ComboboxItem key={option.value} value={option}>
              {option.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}
