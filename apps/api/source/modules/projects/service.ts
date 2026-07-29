import { db, schema } from '@workspace/database'
import { desc, eq } from 'drizzle-orm'

const slugify = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const listAllProjects = async () => {
  const rows = await db
    .select({
      project: schema.project,
      ownerId: schema.user.id,
      ownerName: schema.user.name,
      ownerImage: schema.user.image,
    })
    .from(schema.project)
    .leftJoin(schema.user, eq(schema.project.ownerId, schema.user.id))
    .orderBy(desc(schema.project.createdAt))

  return rows.map(({ project, ownerId, ownerName, ownerImage }) => ({
    ...project,
    owner: ownerId && ownerName
      ? { id: ownerId, name: ownerName, image: ownerImage }
      : null,
  }))
}

export const updateProject = async (
  id: string,
  data: {
    status?: 'backlog' | 'planned' | 'in_progress' | 'completed' | 'canceled'
    priority?: 'urgent' | 'high' | 'medium' | 'low'
  },
) => {
  const [project] = await db
    .update(schema.project)
    .set(data)
    .where(eq(schema.project.id, id))
    .returning()

  return project ?? null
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
