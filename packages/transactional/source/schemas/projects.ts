import { z } from 'zod'

import { contactResponseSchema } from './contacts'

const prioritySchema = z.enum(['urgent', 'high', 'medium', 'low'])

export const ownerSchema = z.object({
  id: z.string(),
  name: z.string(),
  image: z.string().nullable(),
})

export const projectMemberRoleSchema = z.enum([
  'owner',
  'admin',
  'editor',
  'viewer',
])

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
  role: projectMemberRoleSchema.nullable(),
  canEdit: z.boolean(),
  canManage: z.boolean(),
  canTransfer: z.boolean(),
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
  name: z.string().min(3).max(100).optional(),
  description: z.string().max(500).nullable().optional(),
  status: z
    .enum(['backlog', 'planned', 'in_progress', 'completed', 'canceled'])
    .optional(),
  priority: prioritySchema.optional(),
})

export const projectParamsSchema = z.object({
  id: z.string(),
})

export const projectDetailResponseSchema = projectResponseSchema.extend({
  contacts: z.array(contactResponseSchema),
})

export const projectCanvasSchema = z.object({
  projectId: z.string(),
  scene: z.record(z.string(), z.unknown()),
  updatedAt: z.union([z.string(), z.date()]),
})

export const updateProjectCanvasSchema = z.object({
  scene: z.record(z.string(), z.unknown()),
})

export const projectsListResponseSchema = z.array(projectResponseSchema)

export const projectMemberResponseSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  userId: z.string(),
  role: projectMemberRoleSchema,
  user: ownerSchema,
})

export const projectMembersListResponseSchema = z.array(
  projectMemberResponseSchema
)

export const createProjectMemberSchema = z.object({
  userId: z.string(),
})

export const updateProjectMemberRoleSchema = z.object({
  role: projectMemberRoleSchema,
})

export const projectMemberParamsSchema = z.object({
  id: z.string(),
  memberId: z.string(),
})

export const updateProjectOwnerSchema = z.object({
  ownerId: z.string(),
})
