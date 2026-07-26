import { betterAuth } from 'better-auth'
import { drizzleAdapter } from 'better-auth/adapters/drizzle'
import { db, schema } from '@workspace/database'
import { eq } from 'drizzle-orm'

const trustedOrigins = process.env.BETTER_AUTH_TRUSTED_ORIGINS
  ? process.env.BETTER_AUTH_TRUSTED_ORIGINS.split(',').map((s) => s.trim())
  : ['http://localhost:3000']

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: 'pg' }),
  basePath: '/auth',
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      systemRole: {
        type: 'string',
        defaultValue: 'USER',
      },
    },
  },
  trustedOrigins,
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          const invite = await db.query.systemInvite.findFirst({
            where: eq(schema.systemInvite.email, user.email),
          })

          if (invite) {
            await db
              .update(schema.systemInvite)
              .set({ useCount: invite.useCount + 1 })
              .where(eq(schema.systemInvite.id, invite.id))
          }
        },
      },
    },
  },
})

export type Session = typeof auth.$Infer.Session
export type Auth = typeof auth
