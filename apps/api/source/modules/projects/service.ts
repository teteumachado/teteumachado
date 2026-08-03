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
    name?: string
    description?: string | null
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

export const getProjectById = async (id: string) => {
  const rows = await db
    .select({
      project: schema.project,
      ownerId: schema.user.id,
      ownerName: schema.user.name,
      ownerImage: schema.user.image,
    })
    .from(schema.project)
    .leftJoin(schema.user, eq(schema.project.ownerId, schema.user.id))
    .where(eq(schema.project.id, id))

  if (!rows[0]) return null

  const { project: p, ownerId, ownerName, ownerImage } = rows[0]

  const contacts = await db
    .select()
    .from(schema.contact)
    .where(eq(schema.contact.projectId, id))
    .orderBy(desc(schema.contact.createdAt))

  return {
    ...p,
    owner: ownerId && ownerName
      ? { id: ownerId, name: ownerName, image: ownerImage }
      : null,
    contacts,
  }
}

export const getProjectCanvas = async (projectId: string) => {
  const [canvas] = await db
    .select()
    .from(schema.projectCanvas)
    .where(eq(schema.projectCanvas.projectId, projectId))

  return canvas ?? null
}

export const upsertProjectCanvas = async (
  projectId: string,
  scene: Record<string, unknown>,
) => {
  const existing = await getProjectCanvas(projectId)

  if (existing) {
    const [updated] = await db
      .update(schema.projectCanvas)
      .set({ scene })
      .where(eq(schema.projectCanvas.projectId, projectId))
      .returning()

    return updated
  }

  const [created] = await db
    .insert(schema.projectCanvas)
    .values({ id: crypto.randomUUID(), projectId, scene })
    .returning()

  return created
}

export const listProjectMembers = async (projectId: string) => {
  const rows = await db
    .select({
      member: schema.projectMember,
      userId: schema.user.id,
      userName: schema.user.name,
      userImage: schema.user.image,
    })
    .from(schema.projectMember)
    .innerJoin(schema.user, eq(schema.projectMember.userId, schema.user.id))
    .where(eq(schema.projectMember.projectId, projectId))

  return rows.map(({ member, userId, userName, userImage }) => ({
    id: member.id,
    projectId: member.projectId,
    userId: member.userId,
    role: member.role,
    user: { id: userId, name: userName, image: userImage },
  }))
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
