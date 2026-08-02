import { relations } from 'drizzle-orm'
import { jsonb, pgTable, text, timestamp } from 'drizzle-orm/pg-core'

import { project } from './project.js'

export const projectCanvas = pgTable('project_canvas', {
  id: text('id').primaryKey(),
  projectId: text('project_id')
    .notNull()
    .unique()
    .references(() => project.id, { onDelete: 'cascade' }),
  scene: jsonb('scene').$type<Record<string, unknown>>().notNull(),
  updatedAt: timestamp('updated_at')
    .defaultNow()
    .$onUpdate(() => new Date())
    .notNull(),
})

export const projectCanvasRelations = relations(projectCanvas, ({ one }) => ({
  project: one(project, {
    fields: [projectCanvas.projectId],
    references: [project.id],
  }),
}))
