import { db, schema } from '@workspace/database'
import { eq, and, lt, gt } from 'drizzle-orm'

export interface CreateInviteParams {
  email: string
  createdBy: string
}

export interface InviteResult {
  id: string
  email: string
  token: string
  expiresAt: Date
}

export async function createInvite(
  params: CreateInviteParams,
): Promise<InviteResult> {
  const { nanoid } = await import('nanoid')
  const { customAlphabet } = await import('nanoid')

  const tokenGen = customAlphabet(
    'abcdefghijklmnopqrstuvwxyz0123456789',
    32,
  )
  const token = tokenGen()

  const expiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000)

  const invites = await db
    .insert(schema.systemInvite)
    .values({
      id: nanoid(),
      email: params.email,
      createdBy: params.createdBy,
      token,
      role: 'USER',
      maxUses: 1,
      useCount: 0,
      expiresAt,
    })
    .returning({
      id: schema.systemInvite.id,
      email: schema.systemInvite.email,
      token: schema.systemInvite.token,
      expiresAt: schema.systemInvite.expiresAt,
    })

  const invite = invites[0]!

  return {
    id: invite.id,
    email: invite.email,
    token: invite.token,
    expiresAt: invite.expiresAt!,
  }
}

export async function validateInviteToken(token: string) {
  const now = new Date()

  const invite = await db.query.systemInvite.findFirst({
    where: and(
      eq(schema.systemInvite.token, token),
      gt(schema.systemInvite.expiresAt, now),
    ),
  })

  if (!invite) {
    return null
  }

  if (invite.useCount >= invite.maxUses) {
    return null
  }

  return invite
}

export async function consumeInvite(inviteId: string) {
  const invite = await db.query.systemInvite.findFirst({
    where: eq(schema.systemInvite.id, inviteId),
  })

  if (!invite) return

  await db
    .update(schema.systemInvite)
    .set({
      useCount: invite.useCount + 1,
    })
    .where(eq(schema.systemInvite.id, inviteId))
}
