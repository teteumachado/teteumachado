import { relations } from 'drizzle-orm'
import { pgTable, text, timestamp, integer, index } from 'drizzle-orm/pg-core'

import { user } from './auth.js'
import { project } from './project.js'

export const projectInvite = pgTable(
  'project_invite',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references(() => project.id, { onDelete: 'cascade' }),
    createdBy: text('created_by')
      .notNull()
      .references(() => user.id),
    token: text('token').notNull().unique(),
    role: text('role', { enum: ['admin', 'editor', 'viewer'] }).notNull(),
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
    index('project_invite_projectId_idx').on(table.projectId),
    index('project_invite_token_idx').on(table.token),
  ]
)

export const projectInviteRelations = relations(projectInvite, ({ one }) => ({
  project: one(project, {
    fields: [projectInvite.projectId],
    references: [project.id],
  }),
  creator: one(user, {
    fields: [projectInvite.createdBy],
    references: [user.id],
  }),
}))
