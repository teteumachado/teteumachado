import { and, eq } from 'drizzle-orm'
import { db, schema } from '@workspace/database'

export type ProjectRole = 'owner' | 'admin' | 'editor' | 'viewer'

export const ROLE_RANK: Record<ProjectRole, number> = {
  viewer: 1,
  editor: 2,
  admin: 3,
  owner: 4,
}

export const isSystemBypass = (systemRole: string | null | undefined) =>
  systemRole === 'OWNER' || systemRole === 'ADMIN'

export const getProjectRole = async (
  projectId: string,
  userId: string,
): Promise<ProjectRole | null> => {
  const [member] = await db
    .select({ role: schema.projectMember.role })
    .from(schema.projectMember)
    .where(
      and(
        eq(schema.projectMember.projectId, projectId),
        eq(schema.projectMember.userId, userId),
      ),
    )

  return (member?.role ?? null) as ProjectRole | null
}

export type ProjectAccess =
  | { access: 'allow'; role: ProjectRole | null }
  | { access: 'forbidden'; role: ProjectRole | null }
  | { access: 'none'; role: null }

export const requireProjectRole = async (
  projectId: string,
  userId: string,
  systemRole: string | null | undefined,
  minRole: ProjectRole,
): Promise<ProjectAccess> => {
  if (isSystemBypass(systemRole)) return { access: 'allow', role: null }

  const role = await getProjectRole(projectId, userId)
  if (!role) return { access: 'none', role: null }

  if (ROLE_RANK[role] < ROLE_RANK[minRole]) {
    return { access: 'forbidden', role }
  }

  return { access: 'allow', role }
}

export const effectiveRole = (
  role: ProjectRole | null,
  systemRole: string | null | undefined,
) => {
  if (isSystemBypass(systemRole)) {
    return { canEdit: true, canManage: true, canTransfer: true }
  }

  return {
    canEdit: !!role && ROLE_RANK[role] >= ROLE_RANK.editor,
    canManage: !!role && ROLE_RANK[role] >= ROLE_RANK.admin,
    canTransfer: role === 'owner',
  }
}
