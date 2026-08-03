import { relations } from 'drizzle-orm'
import { pgTable, text, timestamp, index } from 'drizzle-orm/pg-core'

import { user } from './auth.js'
import { project } from './project.js'

export const task = pgTable(
  'task',
  {
    id: text('id').primaryKey(),
    projectId: text('project_id')
      .notNull()
      .references(() => project.id, { onDelete: 'cascade' }),
    title: text('title').notNull(),
    description: text('description'),
    status: text('status', {
      enum: ['backlog', 'todo', 'in_progress', 'done', 'canceled'],
    })
      .default('todo')
      .notNull(),
    priority: text('priority', {
      enum: ['urgent', 'high', 'medium', 'low'],
    })
      .default('medium')
      .notNull(),
    type: text('type', {
      enum: ['bug', 'feature', 'improvement', 'task', 'chore'],
    })
      .default('task')
      .notNull(),
    dueDate: timestamp('due_date'),
    assigneeId: text('assignee_id').references(() => user.id, {
      onDelete: 'set null',
    }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at')
      .defaultNow()
      .$onUpdate(() => /* @__PURE__ */ new Date())
      .notNull(),
  },
  (table) => [
    index('task_projectId_idx').on(table.projectId),
    index('task_assigneeId_idx').on(table.assigneeId),
  ]
)

export const taskRelations = relations(task, ({ one }) => ({
  project: one(project, {
    fields: [task.projectId],
    references: [project.id],
  }),
  assignee: one(user, {
    fields: [task.assigneeId],
    references: [user.id],
  }),
}))
