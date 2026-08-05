import { db, schema } from '@workspace/database'
import { and, desc, eq } from 'drizzle-orm'

type ContactStatus = 'new' | 'contacted' | 'qualified' | 'converted' | 'lost'

type CreateContactData = {
  name: string
  email?: string | null
  phone?: string | null
  company?: string | null
  source?: string | null
  notes?: string | null
  status?: ContactStatus
  projectId?: string | null
}

type UpdateContactData = Partial<CreateContactData>

export const listContacts = async (ownerId: string) => {
  return db
    .select()
    .from(schema.contact)
    .where(eq(schema.contact.ownerId, ownerId))
    .orderBy(desc(schema.contact.createdAt))
}

export const createContact = async (
  data: CreateContactData,
  ownerId: string,
) => {
  const [contact] = await db
    .insert(schema.contact)
    .values({
      id: crypto.randomUUID(),
      name: data.name,
      email: data.email ?? null,
      phone: data.phone ?? null,
      company: data.company ?? null,
      source: data.source ?? null,
      notes: data.notes ?? null,
      status: data.status ?? 'new',
      projectId: data.projectId ?? null,
      ownerId,
    })
    .returning()

  if (!contact) throw new Error('Failed to create contact')

  return contact
}

export const getContactById = async (id: string) => {
  const [contact] = await db
    .select()
    .from(schema.contact)
    .where(eq(schema.contact.id, id))

  return contact ?? null
}

export const updateProjectContact = async (
  id: string,
  data: UpdateContactData,
) => {
  const [contact] = await db
    .update(schema.contact)
    .set(data)
    .where(eq(schema.contact.id, id))
    .returning()

  return contact ?? null
}

export const updateContact = async (
  id: string,
  ownerId: string,
  data: UpdateContactData,
) => {
  const [contact] = await db
    .update(schema.contact)
    .set(data)
    .where(
      and(eq(schema.contact.id, id), eq(schema.contact.ownerId, ownerId))
    )
    .returning()

  return contact ?? null
}

export const deleteProjectContact = async (id: string) => {
  const [contact] = await db
    .delete(schema.contact)
    .where(eq(schema.contact.id, id))
    .returning({ id: schema.contact.id })

  return contact ?? null
}

export const deleteContact = async (id: string, ownerId: string) => {
  const [contact] = await db
    .delete(schema.contact)
    .where(
      and(eq(schema.contact.id, id), eq(schema.contact.ownerId, ownerId))
    )
    .returning({ id: schema.contact.id })

  return contact ?? null
}
