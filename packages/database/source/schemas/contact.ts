import { relations } from 'drizzle-orm'
import { pgTable, text, timestamp, index } from 'drizzle-orm/pg-core'

import { user } from './auth.js'
import { project } from './project.js'

export const contact = pgTable(
  'contact',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    email: text('email'),
    phone: text('phone'),
    company: text('company'),
    source: text('source'),
    notes: text('notes'),
    status: text('status', {
      enum: ['new', 'contacted', 'qualified', 'converted', 'lost'],
    })
      .default('new')
      .notNull(),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
    ownerId: text('owner_id').references(() => user.id, {
      onDelete: 'set null',
    }),
    projectId: text('project_id').references(() => project.id, {
      onDelete: 'set null',
    }),
  },
  (table) => [index('contact_ownerId_idx').on(table.ownerId)]
)

export const contactRelations = relations(contact, ({ one }) => ({
  owner: one(user, {
    fields: [contact.ownerId],
    references: [user.id],
  }),
  project: one(project, {
    fields: [contact.projectId],
    references: [project.id],
  }),
}))
