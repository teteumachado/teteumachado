import { db, schema } from '@workspace/database'
import { and, desc, eq } from 'drizzle-orm'

import { effectiveRole, isSystemBypass, type ProjectRole } from './permissions'

const slugify = (name: string): string =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const enrichProject = <T extends Record<string, unknown>>(
  project: T,
  role: ProjectRole | null,
  systemRole: string | null | undefined,
) => ({
  ...project,
  role,
  ...effectiveRole(role, systemRole),
})

export const listAllProjects = async (
  userId: string,
  systemRole: string | null | undefined,
) => {
  const bypass = isSystemBypass(systemRole)

  const base = {
    project: schema.project,
    ownerId: schema.user.id,
    ownerName: schema.user.name,
    ownerImage: schema.user.image,
  } as const

  const rows = bypass
    ? await db
        .select(base)
        .from(schema.project)
        .leftJoin(schema.user, eq(schema.project.ownerId, schema.user.id))
        .orderBy(desc(schema.project.createdAt))
    : await db
        .select({ ...base, role: schema.projectMember.role })
        .from(schema.project)
        .innerJoin(
          schema.projectMember,
          and(
            eq(schema.projectMember.projectId, schema.project.id),
            eq(schema.projectMember.userId, userId),
          ),
        )
        .leftJoin(schema.user, eq(schema.project.ownerId, schema.user.id))
        .orderBy(desc(schema.project.createdAt))

  return rows.map(({ project, ownerId, ownerName, ownerImage, ...rest }) => {
    const role = bypass ? null : ((rest as { role?: ProjectRole }).role ?? null)

    return enrichProject(
      {
        ...project,
        owner: ownerId && ownerName
          ? { id: ownerId, name: ownerName, image: ownerImage }
          : null,
      },
      role,
      systemRole,
    )
  })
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

export const listProjectContacts = async (projectId: string) => {
  return db
    .select()
    .from(schema.contact)
    .where(eq(schema.contact.projectId, projectId))
    .orderBy(desc(schema.contact.createdAt))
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

  return rows.map(mapMemberRow)
}

const mapMemberRow = ({
  member,
  userId,
  userName,
  userImage,
}: {
  member: typeof schema.projectMember.$inferSelect
  userId: string
  userName: string
  userImage: string | null
}) => ({
  id: member.id,
  projectId: member.projectId,
  userId: member.userId,
  role: member.role,
  user: { id: userId, name: userName, image: userImage },
})

export const getProjectMemberById = async (
  projectId: string,
  memberId: string,
) => {
  const rows = await db
    .select({
      member: schema.projectMember,
      userId: schema.user.id,
      userName: schema.user.name,
      userImage: schema.user.image,
    })
    .from(schema.projectMember)
    .innerJoin(schema.user, eq(schema.projectMember.userId, schema.user.id))
    .where(
      and(
        eq(schema.projectMember.id, memberId),
        eq(schema.projectMember.projectId, projectId),
      ),
    )

  if (!rows[0]) return null

  return mapMemberRow(rows[0])
}

export const addProjectMember = async (projectId: string, userId: string) => {
  const [user] = await db
    .select({ id: schema.user.id })
    .from(schema.user)
    .where(eq(schema.user.id, userId))

  if (!user) throw new Error('User not found.')

  const [existing] = await db
    .select({ id: schema.projectMember.id })
    .from(schema.projectMember)
    .where(
      and(
        eq(schema.projectMember.projectId, projectId),
        eq(schema.projectMember.userId, userId),
      ),
    )

  if (existing) throw new Error('User is already a member of this project.')

  const [member] = await db
    .insert(schema.projectMember)
    .values({
      id: crypto.randomUUID(),
      projectId,
      userId,
      role: 'viewer',
    })
    .returning()

  if (!member) throw new Error('Failed to add member.')

  const created = await getProjectMemberById(projectId, member.id)
  if (!created) throw new Error('Failed to add member.')

  return created
}

export const updateProjectMemberRole = async (
  projectId: string,
  memberId: string,
  role: 'owner' | 'admin' | 'editor' | 'viewer',
) => {
  const existing = await getProjectMemberById(projectId, memberId)
  if (!existing) return null

  if (existing.role === 'owner') {
    throw new Error(
      'Cannot change the owner role. Transfer ownership instead.',
    )
  }

  if (role === 'owner') {
    throw new Error('Use the ownership transfer to assign the owner role.')
  }

  const [member] = await db
    .update(schema.projectMember)
    .set({ role })
    .where(eq(schema.projectMember.id, memberId))
    .returning()

  if (!member) return null

  return getProjectMemberById(projectId, member.id)
}

export const removeProjectMember = async (
  projectId: string,
  memberId: string,
) => {
  const existing = await getProjectMemberById(projectId, memberId)
  if (!existing) return null

  if (existing.role === 'owner') {
    throw new Error(
      'Cannot remove the project owner. Transfer ownership instead.',
    )
  }

  const [deleted] = await db
    .delete(schema.projectMember)
    .where(eq(schema.projectMember.id, memberId))
    .returning({ id: schema.projectMember.id })

  return deleted ?? null
}

export const transferProjectOwnership = async (
  projectId: string,
  newOwnerId: string,
) => {
  const [project] = await db
    .select()
    .from(schema.project)
    .where(eq(schema.project.id, projectId))

  if (!project) return null

  const [targetMember] = await db
    .select()
    .from(schema.projectMember)
    .where(
      and(
        eq(schema.projectMember.projectId, projectId),
        eq(schema.projectMember.userId, newOwnerId),
      ),
    )

  if (!targetMember) throw new Error('New owner must be a project member.')

  await db.transaction(async (tx) => {
    if (project.ownerId) {
      await tx
        .update(schema.projectMember)
        .set({ role: 'admin' })
        .where(
          and(
            eq(schema.projectMember.projectId, projectId),
            eq(schema.projectMember.userId, project.ownerId),
          ),
        )
    }

    await tx
      .update(schema.projectMember)
      .set({ role: 'owner' })
      .where(eq(schema.projectMember.id, targetMember.id))

    await tx
      .update(schema.project)
      .set({ ownerId: newOwnerId })
      .where(eq(schema.project.id, projectId))
  })

  return getProjectById(projectId)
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
