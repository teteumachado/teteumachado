'use client'

import {
  IconBug,
  IconSparkles,
  IconTrendingUp,
  IconCheckbox,
  IconTool,
} from '@tabler/icons-react'
import { Badge } from '@workspace/ui/components/badge'
import { cn } from '@workspace/ui/lib/utils'
import { cva } from 'class-variance-authority'

const taskTypeVariants = cva('', {
  variants: {
    type: {
      bug: 'bg-destructive/10 text-destructive',
      feature:
        'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      improvement:
        'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      task: 'bg-muted text-muted-foreground',
      chore:
        'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
    },
  },
  defaultVariants: {
    type: 'task',
  },
})

const TASK_TYPE_ICON = {
  bug: IconBug,
  feature: IconSparkles,
  improvement: IconTrendingUp,
  task: IconCheckbox,
  chore: IconTool,
} as const

const TASK_TYPE_LABEL = {
  bug: 'Bug',
  feature: 'Feature',
  improvement: 'Melhoria',
  task: 'Tarefa',
  chore: 'Manutenção',
} as const

type TaskTypeBadgeProps = {
  type: keyof typeof TASK_TYPE_LABEL
  className?: string
}

function TaskTypeBadge({ type, className }: TaskTypeBadgeProps) {
  const Icon = TASK_TYPE_ICON[type]
  return (
    <Badge
      variant="outline"
      className={cn(taskTypeVariants({ type }), className)}
    >
      <Icon data-icon="inline-start" />
      {TASK_TYPE_LABEL[type]}
    </Badge>
  )
}

export { TaskTypeBadge, TASK_TYPE_LABEL, taskTypeVariants }
