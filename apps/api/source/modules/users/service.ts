import { db, schema } from '@workspace/database'
import { eq, not, desc, and } from 'drizzle-orm'

export async function listUsers() {
  const users = await db
    .select({
      id: schema.user.id,
      name: schema.user.name,
      email: schema.user.email,
      image: schema.user.image,
      systemRole: schema.user.systemRole,
      createdAt: schema.user.createdAt,
    })
    .from(schema.user)
    .orderBy(desc(schema.user.createdAt))

  return users
}

export async function updateUserRole(userId: string, role: string) {
  const [updated] = await db
    .update(schema.user)
    .set({ systemRole: role as 'OWNER' | 'ADMIN' | 'USER' })
    .where(eq(schema.user.id, userId))
    .returning({
      id: schema.user.id,
      name: schema.user.name,
      email: schema.user.email,
      image: schema.user.image,
      systemRole: schema.user.systemRole,
      createdAt: schema.user.createdAt,
    })

  return updated ?? null
}

export async function deleteUser(userId: string) {
  const [deleted] = await db
    .delete(schema.user)
    .where(eq(schema.user.id, userId))
    .returning({ id: schema.user.id })

  return deleted ?? null
}

export async function getUserById(userId: string) {
  const user = await db.query.user.findFirst({
    where: eq(schema.user.id, userId),
  })

  return user ?? null
}

export async function ensureAtLeastOneOwner(excludingUserId?: string) {
  const owners = await db
    .select({ id: schema.user.id })
    .from(schema.user)
    .where(
      excludingUserId
        ? and(eq(schema.user.systemRole, 'OWNER'), not(eq(schema.user.id, excludingUserId)))
        : eq(schema.user.systemRole, 'OWNER'),
    )

  return owners.length > 0
}
