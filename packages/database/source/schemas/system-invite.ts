import { relations } from 'drizzle-orm'
import { pgTable, text, timestamp, integer, index } from 'drizzle-orm/pg-core'

import { user } from './auth.js'

export const systemInvite = pgTable(
  'system_invite',
  {
    id: text('id').primaryKey(),
    email: text('email').notNull(),
    createdBy: text('created_by')
      .notNull()
      .references(() => user.id),
    token: text('token').notNull().unique(),
    role: text('role', { enum: ['OWNER', 'ADMIN', 'USER'] })
      .default('USER')
      .notNull(),
    maxUses: integer('max_uses').default(0).notNull(),
    useCount: integer('use_count').default(0).notNull(),
    expiresAt: timestamp('expires_at'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index('system_invite_created_by_idx').on(table.createdBy),
    index('system_invite_token_idx').on(table.token),
  ]
)

export const systemInviteRelations = relations(systemInvite, ({ one }) => ({
  creator: one(user, {
    fields: [systemInvite.createdBy],
    references: [user.id],
  }),
}))
