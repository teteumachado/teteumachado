'use client'

import {
  IconListDetails,
  IconCalendarClock,
  IconLoader2,
  IconCheck,
  IconCancel,
} from '@tabler/icons-react'
import { Badge } from '@workspace/ui/components/badge'
import { cn } from '@workspace/ui/lib/utils'
import { cva } from 'class-variance-authority'

const statusVariants = cva('', {
  variants: {
    status: {
      backlog: 'bg-muted text-muted-foreground',
      planned:
        'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      in_progress:
        'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
      completed:
        'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      canceled: 'bg-destructive/10 text-destructive',
    },
  },
  defaultVariants: {
    status: 'backlog',
  },
})

const STATUS_ICON = {
  backlog: IconListDetails,
  planned: IconCalendarClock,
  in_progress: IconLoader2,
  completed: IconCheck,
  canceled: IconCancel,
} as const

const STATUS_LABEL = {
  backlog: 'Backlog',
  planned: 'Planejado',
  in_progress: 'Em Andamento',
  completed: 'Concluído',
  canceled: 'Cancelado',
} as const

type StatusBadgeProps = {
  status: keyof typeof STATUS_LABEL
  className?: string
}

function StatusBadge({ status, className }: StatusBadgeProps) {
  const Icon = STATUS_ICON[status]
  return (
    <Badge
      variant="outline"
      className={cn(statusVariants({ status }), className)}
    >
      <Icon data-icon="inline-start" />
      {STATUS_LABEL[status]}
    </Badge>
  )
}

export { StatusBadge, STATUS_LABEL, statusVariants }
