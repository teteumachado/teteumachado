import { db, schema } from '@workspace/database'
import { desc } from 'drizzle-orm'

const slugify = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

const STATUS_MAP: Record<string, (typeof schema.project.$inferSelect)['status']> = {
  active: 'in_progress',
  archived: 'completed',
}

const serializeProject = (
  project: typeof schema.project.$inferSelect,
) => ({
  ...project,
  status: STATUS_MAP[project.status] ?? project.status,
  createdAt: project.createdAt.toISOString(),
  updatedAt: project.updatedAt.toISOString(),
})

export const listAllProjects = async () => {
  const projects = await db
    .select()
    .from(schema.project)
    .orderBy(desc(schema.project.createdAt))

  return projects.map(serializeProject)
}

export const createProject = async (
  data: {
    name: string
    description?: string | null
    status?: 'backlog' | 'planned' | 'in_progress' | 'completed' | 'canceled'
  },
  ownerId: string,
) => {
  const slug = slugify(data.name)

  const [project] = await db
    .insert(schema.project)
    .values({
      id: crypto.randomUUID(),
      name: data.name,
      slug,
      description: data.description ?? null,
      status: data.status ?? 'backlog',
      ownerId,
    })
    .returning()

  if (!project) throw new Error('Failed to create project')

  return serializeProject(project)
}
