import { db, schema } from '@workspace/database'
import { desc, eq } from 'drizzle-orm'

const slugify = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const listAllProjects = async () => {
  const projects = await db
    .select()
    .from(schema.project)
    .orderBy(desc(schema.project.createdAt))

  return projects
}

export const createProject = async (
  data: {
    name: string
    description?: string | null
    status?: 'backlog' | 'planned' | 'in_progress' | 'completed' | 'canceled'
    priority?: 'urgent' | 'high' | 'medium' | 'low'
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
      priority: data.priority ?? 'medium',
      ownerId,
    })
    .returning()

  if (!project) throw new Error('Failed to create project')

  const [projectMember] = await db.insert(schema.projectMember).values({
    id: crypto.randomUUID(),
    projectId: project.id,
    userId: ownerId,
    role: 'owner',
  }).returning()

  if (!projectMember) {
    await db.delete(schema.project).where(eq(schema.project.id, project.id))
    throw new Error('Failed do create project owner member')
  }

  return {
    project,
    project_member: projectMember
  }
}
