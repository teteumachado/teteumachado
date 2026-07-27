'use client'

import {
  IconAlertCircle,
  IconArrowUp,
  IconMinus,
  IconArrowDown,
} from '@tabler/icons-react'
import { Badge } from '@workspace/ui/components/badge'
import { cn } from '@workspace/ui/lib/utils'
import { cva } from 'class-variance-authority'

const priorityVariants = cva('', {
  variants: {
    priority: {
      urgent: 'border-destructive/30 bg-destructive/15 text-destructive',
      high: 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400',
      medium:
        'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
      low: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
    },
  },
  defaultVariants: {
    priority: 'medium',
  },
})

const PRIORITY_ICON = {
  urgent: IconAlertCircle,
  high: IconArrowUp,
  medium: IconMinus,
  low: IconArrowDown,
} as const

export const PRIORITY_LABEL = {
  urgent: 'Urgente',
  high: 'Alta',
  medium: 'Média',
  low: 'Baixa',
} as const

type PriorityBadgeProps = {
  priority: keyof typeof PRIORITY_LABEL
  className?: string
}

export function PriorityBadge({ priority, className }: PriorityBadgeProps) {
  const Icon = PRIORITY_ICON[priority]
  return (
    <Badge
      variant="outline"
      className={cn(priorityVariants({ priority }), className)}
    >
      <Icon data-icon="inline-start" />
      {PRIORITY_LABEL[priority]}
    </Badge>
  )
}
