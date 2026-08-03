import type { z } from 'zod'
import type { taskResponseSchema } from '@workspace/transactional/schemas'

export type TaskRow = z.infer<typeof taskResponseSchema>

export type TaskStatus = TaskRow['status']
export type TaskPriority = TaskRow['priority']
export type TaskType = TaskRow['type']
