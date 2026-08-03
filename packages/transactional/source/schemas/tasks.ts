import { z } from 'zod'

const taskStatusSchema = z.enum([
  'backlog',
  'todo',
  'in_progress',
  'done',
  'canceled',
])

const taskPrioritySchema = z.enum(['urgent', 'high', 'medium', 'low'])

const taskTypeSchema = z.enum(['bug', 'feature', 'improvement', 'task', 'chore'])

export const taskAssigneeSchema = z.object({
  id: z.string(),
  name: z.string(),
  image: z.string().nullable(),
})

export const taskProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
})

export const taskResponseSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  title: z.string(),
  description: z.string().nullable(),
  status: taskStatusSchema,
  priority: taskPrioritySchema,
  type: taskTypeSchema,
  dueDate: z.union([z.string(), z.date()]).nullable(),
  assigneeId: z.string().nullable(),
  createdAt: z.union([z.string(), z.date()]),
  updatedAt: z.union([z.string(), z.date()]),
  assignee: taskAssigneeSchema.nullable().optional(),
  project: taskProjectSchema.optional(),
})

export const createTaskSchema = z.object({
  title: z.string().min(2).max(200),
  description: z.string().max(2000).nullable().optional(),
  projectId: z.string(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  type: taskTypeSchema.optional(),
  dueDate: z.string().nullable().optional(),
  assigneeId: z.string().nullable().optional(),
})

export const updateTaskSchema = z.object({
  title: z.string().min(2).max(200).optional(),
  description: z.string().max(2000).nullable().optional(),
  status: taskStatusSchema.optional(),
  priority: taskPrioritySchema.optional(),
  type: taskTypeSchema.optional(),
  dueDate: z.string().nullable().optional(),
  assigneeId: z.string().nullable().optional(),
})

export const taskParamsSchema = z.object({
  id: z.string(),
})

export const tasksQuerySchema = z.object({
  projectId: z.string().optional(),
  assigneeId: z.string().optional(),
  status: taskStatusSchema.optional(),
  type: taskTypeSchema.optional(),
  priority: taskPrioritySchema.optional(),
})

export const tasksListResponseSchema = z.array(taskResponseSchema)
