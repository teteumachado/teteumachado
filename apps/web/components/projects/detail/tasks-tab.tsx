'use client'

import { TasksView } from '@/components/tasks/list'

export function TasksTab({
  projectId,
  canEdit,
}: {
  projectId: string
  canEdit: boolean
}) {
  return <TasksView projectId={projectId} canEdit={canEdit} />
}
