'use client'

import {
  IconListDetails,
  IconCircleDashed,
  IconLoader2,
  IconCheck,
  IconCancel,
} from '@tabler/icons-react'
import { Badge } from '@workspace/ui/components/badge'
import { cn } from '@workspace/ui/lib/utils'
import { cva } from 'class-variance-authority'

const taskStatusVariants = cva('', {
  variants: {
    status: {
      backlog: 'bg-muted text-muted-foreground',
      todo: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      in_progress:
        'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
      done: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      canceled: 'bg-destructive/10 text-destructive',
    },
  },
  defaultVariants: {
    status: 'todo',
  },
})

const TASK_STATUS_ICON = {
  backlog: IconListDetails,
  todo: IconCircleDashed,
  in_progress: IconLoader2,
  done: IconCheck,
  canceled: IconCancel,
} as const

const TASK_STATUS_LABEL = {
  backlog: 'Backlog',
  todo: 'A Fazer',
  in_progress: 'Em Andamento',
  done: 'Concluída',
  canceled: 'Cancelada',
} as const

type TaskStatusBadgeProps = {
  status: keyof typeof TASK_STATUS_LABEL
  className?: string
}

function TaskStatusBadge({ status, className }: TaskStatusBadgeProps) {
  const Icon = TASK_STATUS_ICON[status]
  return (
    <Badge
      variant="outline"
      className={cn(taskStatusVariants({ status }), className)}
    >
      <Icon data-icon="inline-start" />
      {TASK_STATUS_LABEL[status]}
    </Badge>
  )
}

export { TaskStatusBadge, TASK_STATUS_LABEL, taskStatusVariants }
