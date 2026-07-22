import { z } from 'zod'

export const projectResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: z.string(),
  description: z.string().nullable(),
  status: z.enum(['backlog', 'planned', 'in_progress', 'completed', 'canceled']),
  createdAt: z.string(),
  updatedAt: z.string(),
  ownerId: z.string().nullable(),
})

export const createProjectSchema = z.object({
  name: z.string().min(3).max(100),
  description: z.string().max(500).nullable().optional(),
  status: z
    .enum(['backlog', 'planned', 'in_progress', 'completed', 'canceled'])
    .optional(),
})

export const projectsListResponseSchema = z.array(projectResponseSchema)
