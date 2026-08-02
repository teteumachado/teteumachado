'use client'

import { useMemo } from 'react'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@workspace/ui/components/select'

type StatusSelectProps<T extends string> = {
  value: T
  options: { value: T; label: string; badge?: React.ReactNode }[]
  onChange: (value: T) => void
}

export function KanbanStatusSelect<T extends string>({
  value,
  options,
  onChange,
}: StatusSelectProps<T>) {
  return (
    <Select
      value={value}
      onValueChange={(next) => {
        if (next) onChange(next as T)
      }}
    >
      <SelectTrigger size="sm" className="h-7 w-full text-xs">
        {options.find((o) => o.value === value)?.badge}
      </SelectTrigger>
      <SelectContent>
        {options.map((opt) => (
          <SelectItem key={opt.value} value={opt.value} className="text-xs">
            {opt.badge ?? opt.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  )
}

export type ColumnConfig<T> = {
  id: string
  title: React.ReactNode
  items: T[]
  emptyMessage?: string
}

type KanbanBoardProps<T> = {
  columns: ColumnConfig<T>[]
  renderCard: (item: T) => React.ReactNode
}

export function KanbanBoard<T>({ columns, renderCard }: KanbanBoardProps<T>) {
  return (
    <div className="flex w-full gap-4 overflow-x-auto pb-4">
      {columns.map((column) => (
        <div
          key={column.id}
          className="flex min-w-[200px] flex-1 flex-col rounded-lg border bg-muted/20"
        >
          <div className="flex items-center gap-2 border-b px-3 py-2">
            {column.title}
            <span className="ml-auto text-xs text-muted-foreground">
              {column.items.length}
            </span>
          </div>
          <div className="flex flex-col gap-2 p-2">
            {column.items.length === 0 ? (
              <p className="px-1 py-4 text-center text-xs text-muted-foreground">
                {column.emptyMessage ?? 'Nenhum'}
              </p>
            ) : (
              column.items.map((item, i) => (
                <div key={i}>{renderCard(item)}</div>
              ))
            )}
          </div>
        </div>
      ))}
    </div>
  )
}
