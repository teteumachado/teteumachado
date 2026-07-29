'use client'

import {
  IconStar,
  IconPhone,
  IconThumbUp,
  IconCheck,
  IconCancel,
} from '@tabler/icons-react'
import { Badge } from '@workspace/ui/components/badge'
import { cn } from '@workspace/ui/lib/utils'
import { cva } from 'class-variance-authority'

const statusVariants = cva('', {
  variants: {
    status: {
      new: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
      contacted:
        'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400',
      qualified:
        'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
      converted:
        'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400',
      lost: 'bg-destructive/10 text-destructive',
    },
  },
  defaultVariants: {
    status: 'new',
  },
})

const STATUS_ICON = {
  new: IconStar,
  contacted: IconPhone,
  qualified: IconThumbUp,
  converted: IconCheck,
  lost: IconCancel,
} as const

const STATUS_LABEL = {
  new: 'Novo',
  contacted: 'Contatado',
  qualified: 'Qualificado',
  converted: 'Convertido',
  lost: 'Perdido',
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
