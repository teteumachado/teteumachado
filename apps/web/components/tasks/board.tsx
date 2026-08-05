'use client'

import { useMemo } from 'react'
import { IconCalendar } from '@tabler/icons-react'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useUpdateTask } from '@/http/update-task'
import { TaskStatusBadge } from './status-badge'
import { TaskTypeBadge } from './type-badge'
import { PriorityBadge } from '../projects/priority-badge'
import { OwnerCell } from '../projects/owner-cell'
import { KanbanBoard } from '@/components/kanban/board'
import { formatDueDate } from './columns'
import type { TaskRow, TaskStatus, TaskPriority } from './types'

const COLUMNS: TaskStatus[] = [
  'backlog',
  'todo',
  'in_progress',
  'done',
  'canceled',
]

const PRIORITY_ORDER: Record<TaskPriority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
}

type TasksBoardProps = {
  tasks: TaskRow[]
  showProject?: boolean
  onEditTask: (task: TaskRow) => void
  canDrag?: boolean
}

export const TasksBoard = ({
  tasks,
  showProject = true,
  onEditTask,
  canDrag = true,
}: TasksBoardProps) => {
  const queryClient = useQueryClient()
  const { mutate } = useUpdateTask()

  const grouped = useMemo(() => {
    const map = new Map<TaskStatus, TaskRow[]>()
    for (const col of COLUMNS) map.set(col, [])
    for (const task of tasks) {
      map.get(task.status)?.push(task)
    }
    return COLUMNS.map((col) => ({
      id: col,
      title: <TaskStatusBadge status={col} />,
      items: (map.get(col) ?? []).sort(
        (a, b) => PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
      ),
    }))
  }, [tasks])

  const handleMoveItem = (taskId: string, status: string) => {
    const optimistic = (old: unknown) =>
      Array.isArray(old)
        ? old.map((item) =>
            item?.id === taskId ? { ...item, status } : item
          )
        : old
    queryClient.setQueriesData({ queryKey: ['tasks'] }, optimistic)
    queryClient.setQueriesData({ queryKey: ['projects'] }, optimistic)
    mutate(
      { id: taskId, data: { status: status as TaskStatus } },
      {
        onError: (err) => {
          queryClient.invalidateQueries({ queryKey: ['tasks'] })
          queryClient.invalidateQueries({ queryKey: ['projects'] })
          toast.error(err.message)
        },
      }
    )
  }

  return (
    <KanbanBoard
      columns={grouped}
      getItemId={(task: TaskRow) => task.id}
      onMoveItem={handleMoveItem}
      isItemDraggable={canDrag ? undefined : () => false}
      renderCard={(task: TaskRow) => (
        <Card
          task={task}
          showProject={showProject}
          onEdit={onEditTask}
          interactive={canDrag}
        />
      )}
    />
  )
}

function Card({
  task,
  showProject,
  onEdit,
  interactive,
}: {
  task: TaskRow
  showProject: boolean
  onEdit: (task: TaskRow) => void
  interactive?: boolean
}) {
  return (
    <div
      className="rounded-md border bg-card p-3 text-sm shadow-xs"
      onClick={interactive ? () => onEdit(task) : undefined}
    >
      <div className="flex items-start justify-between gap-2">
        <span className="truncate font-medium">{task.title}</span>
        <PriorityBadge priority={task.priority} />
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-1.5">
        <TaskTypeBadge type={task.type} />
        {showProject && task.project && (
          <span className="text-xs text-muted-foreground">
            {task.project.name}
          </span>
        )}
      </div>
      {(task.dueDate || task.assignee) && (
        <div className="mt-2 flex items-center justify-between gap-2">
          {task.dueDate ? (
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <IconCalendar className="size-3.5" />
              {formatDueDate(task.dueDate)}
            </span>
          ) : (
            <span />
          )}
          {task.assignee && <OwnerCell owner={task.assignee} />}
        </div>
      )}
    </div>
  )
}
