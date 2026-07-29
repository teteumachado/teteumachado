import { z } from 'zod'

const prioritySchema = z.enum(['urgent', 'high', 'medium', 'low'])

export const ownerSchema = z.object({
  id: z.string(),
  name: z.string(),
  image: z.string().nullable(),
})

export const projectResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  status: z.enum(['backlog', 'planned', 'in_progress', 'completed', 'canceled']),
  priority: prioritySchema,
  createdAt: z.union([z.string(), z.date()]),
  updatedAt: z.union([z.string(), z.date()]),
  ownerId: z.string().nullable(),
  owner: ownerSchema.nullable().optional(),
})

export const createProjectSchema = z.object({
  name: z.string().min(3).max(100),
  description: z.string().max(500).nullable().optional(),
  status: z
    .enum(['backlog', 'planned', 'in_progress', 'completed', 'canceled'])
    .optional(),
  priority: prioritySchema.optional(),
})

export const updateProjectSchema = z.object({
  status: z
    .enum(['backlog', 'planned', 'in_progress', 'completed', 'canceled'])
    .optional(),
  priority: prioritySchema.optional(),
})

export const projectParamsSchema = z.object({
  id: z.string(),
})

export const projectsListResponseSchema = z.array(projectResponseSchema)
