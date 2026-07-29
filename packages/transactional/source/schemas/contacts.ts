import { z } from 'zod'

export const contactStatusSchema = z.enum([
  'new',
  'contacted',
  'qualified',
  'converted',
  'lost',
])

export const contactResponseSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().nullable(),
  phone: z.string().nullable(),
  company: z.string().nullable(),
  source: z.string().nullable(),
  notes: z.string().nullable(),
  status: contactStatusSchema,
  createdAt: z.union([z.string(), z.date()]),
  updatedAt: z.union([z.string(), z.date()]),
  ownerId: z.string().nullable(),
  projectId: z.string().nullable(),
})

export const createContactSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email().max(200).nullable().optional(),
  phone: z.string().max(30).nullable().optional(),
  company: z.string().max(100).nullable().optional(),
  source: z.string().max(100).nullable().optional(),
  notes: z.string().max(2000).nullable().optional(),
  status: contactStatusSchema.optional(),
  projectId: z.string().nullable().optional(),
})

export const updateContactSchema = createContactSchema.partial()

export const contactParamsSchema = z.object({
  id: z.string(),
})

export const contactsListResponseSchema = z.array(contactResponseSchema)
