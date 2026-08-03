'use client'

import { TasksView } from '@/components/tasks/list'

export function TasksTab({ projectId }: { projectId: string }) {
  return <TasksView projectId={projectId} />
}
