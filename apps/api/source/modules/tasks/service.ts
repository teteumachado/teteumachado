import { db, schema } from '@workspace/database'
import { and, desc, eq, type SQL } from 'drizzle-orm'

import { isSystemBypass } from '../projects/permissions'

type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'done' | 'canceled'
type TaskPriority = 'urgent' | 'high' | 'medium' | 'low'
type TaskType = 'bug' | 'feature' | 'improvement' | 'task' | 'chore'

type TaskFilters = {
  projectId?: string
  assigneeId?: string
  status?: TaskStatus
  type?: TaskType
  priority?: TaskPriority
}

type CreateTaskData = {
  title: string
  description?: string | null
  projectId: string
  status?: TaskStatus
  priority?: TaskPriority
  type?: TaskType
  dueDate?: string | null
  assigneeId?: string | null
}

type UpdateTaskData = Partial<Omit<CreateTaskData, 'projectId'>>

const withAssigneeAndProject = {
  task: schema.task,
  assigneeId: schema.user.id,
  assigneeName: schema.user.name,
  assigneeImage: schema.user.image,
  projectId: schema.project.id,
  projectName: schema.project.name,
  projectSlug: schema.project.slug,
} as const

type TaskRow = {
  task: typeof schema.task.$inferSelect
  assigneeId: string | null
  assigneeName: string | null
  assigneeImage: string | null
  projectId: string | null
  projectName: string | null
  projectSlug: string | null
}

const mapRow = (row: TaskRow) => ({
  ...row.task,
  assignee:
    row.assigneeId && row.assigneeName
      ? {
          id: row.assigneeId,
          name: row.assigneeName,
          image: row.assigneeImage,
        }
      : null,
  project:
    row.projectId && row.projectName && row.projectSlug
      ? { id: row.projectId, name: row.projectName, slug: row.projectSlug }
      : undefined,
})

export const listTasks = async (
  filters: TaskFilters,
  userId?: string,
  systemRole?: string | null,
) => {
  const conditions: SQL[] = []
  if (filters.projectId)
    conditions.push(eq(schema.task.projectId, filters.projectId))
  if (filters.assigneeId)
    conditions.push(eq(schema.task.assigneeId, filters.assigneeId))
  if (filters.status) conditions.push(eq(schema.task.status, filters.status))
  if (filters.type) conditions.push(eq(schema.task.type, filters.type))
  if (filters.priority)
    conditions.push(eq(schema.task.priority, filters.priority))

  let query = db
    .select(withAssigneeAndProject)
    .from(schema.task)
    .leftJoin(schema.user, eq(schema.task.assigneeId, schema.user.id))
    .innerJoin(schema.project, eq(schema.task.projectId, schema.project.id))

  if (userId && !isSystemBypass(systemRole)) {
    query = query.innerJoin(
      schema.projectMember,
      and(
        eq(schema.projectMember.projectId, schema.task.projectId),
        eq(schema.projectMember.userId, userId),
      ),
    )
  }

  const rows = await query
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(schema.task.createdAt))

  return rows.map(mapRow)
}

export const getTaskById = async (id: string) => {
  const rows = await db
    .select(withAssigneeAndProject)
    .from(schema.task)
    .leftJoin(schema.user, eq(schema.task.assigneeId, schema.user.id))
    .innerJoin(schema.project, eq(schema.task.projectId, schema.project.id))
    .where(eq(schema.task.id, id))

  if (!rows[0]) return null
  return mapRow(rows[0])
}

export const isProjectMember = async (projectId: string, userId: string) => {
  const [member] = await db
    .select({ id: schema.projectMember.id })
    .from(schema.projectMember)
    .where(
      and(
        eq(schema.projectMember.projectId, projectId),
        eq(schema.projectMember.userId, userId)
      )
    )

  return !!member
}

export const createTask = async (data: CreateTaskData) => {
  const [created] = await db
    .insert(schema.task)
    .values({
      id: crypto.randomUUID(),
      title: data.title,
      description: data.description ?? null,
      projectId: data.projectId,
      status: data.status ?? 'todo',
      priority: data.priority ?? 'medium',
      type: data.type ?? 'task',
      dueDate: data.dueDate ? new Date(data.dueDate) : null,
      assigneeId: data.assigneeId ?? null,
    })
    .returning()

  if (!created) throw new Error('Failed to create task')

  const task = await getTaskById(created.id)
  if (!task) throw new Error('Failed to create task')

  return task
}

export const updateTask = async (id: string, data: UpdateTaskData) => {
  const values: Record<string, unknown> = {}
  if (data.title !== undefined) values.title = data.title
  if (data.description !== undefined) values.description = data.description
  if (data.status !== undefined) values.status = data.status
  if (data.priority !== undefined) values.priority = data.priority
  if (data.type !== undefined) values.type = data.type
  if (data.dueDate !== undefined)
    values.dueDate = data.dueDate ? new Date(data.dueDate) : null
  if (data.assigneeId !== undefined) values.assigneeId = data.assigneeId

  const [updated] = await db
    .update(schema.task)
    .set(values)
    .where(eq(schema.task.id, id))
    .returning()

  if (!updated) return null

  return getTaskById(updated.id)
}

export const deleteTask = async (id: string) => {
  const [deleted] = await db
    .delete(schema.task)
    .where(eq(schema.task.id, id))
    .returning({ id: schema.task.id })

  return deleted ?? null
}
