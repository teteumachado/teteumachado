import { z } from 'zod'

export const userRoleSchema = z.enum(['OWNER', 'ADMIN', 'USER'])

export const userResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string(),
  image: z.string().nullable().optional(),
  systemRole: userRoleSchema,
  createdAt: z.union([z.string(), z.date()]),
})

export const usersListResponseSchema = z.array(userResponseSchema)

export const updateUserRoleBodySchema = z.object({
  role: userRoleSchema,
})

export const updateUserRoleParamsSchema = z.object({
  id: z.string(),
})

export const deleteUserParamsSchema = z.object({
  id: z.string(),
})
