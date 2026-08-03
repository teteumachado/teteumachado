import { relations } from 'drizzle-orm'
import { pgTable, text, timestamp, index } from 'drizzle-orm/pg-core'

import { user } from './auth.js'
import { projectMember } from './project-member.js'
import { contact } from './contact.js'
import { projectCanvas } from './project-canvas.js'
import { task } from './task.js'

export const project = pgTable(
  'project',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull().unique(),
    description: text('description'),
    status: text('status', {
      enum: ['backlog', 'planned', 'in_progress', 'completed', 'canceled'],
    })
      .default('backlog')
      .notNull(),
    priority: text('priority', {
      enum: ['urgent', 'high', 'medium', 'low'],
    })
      .default('medium')
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ownerId: text('owner_id').references(() => user.id, {
      onDelete: 'set null',
    }),
  },
  (table) => [index('project_ownerId_idx').on(table.ownerId)]
)

export const projectRelations = relations(project, ({ one, many }) => ({
  owner: one(user, {
    fields: [project.ownerId],
    references: [user.id],
  }),
  members: many(projectMember),
  contacts: many(contact),
  tasks: many(task),
  canvas: one(projectCanvas, {
    fields: [project.id],
    references: [projectCanvas.projectId],
  }),
}))
