'use client'

import { useState } from 'react'
import {
  DndContext,
  DragOverlay,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragStartEvent,
  type DragEndEvent,
} from '@dnd-kit/core'
import { cn } from '@workspace/ui/lib/utils'

export type ColumnConfig<T> = {
  id: string
  title: React.ReactNode
  items: T[]
  emptyMessage?: string
}

type KanbanBoardProps<T> = {
  columns: ColumnConfig<T>[]
  getItemId: (item: T) => string
  onMoveItem: (itemId: string, columnId: string) => void
  renderCard: (item: T) => React.ReactNode
  isItemDraggable?: (item: T) => boolean
}

export function KanbanBoard<T>({
  columns,
  getItemId,
  onMoveItem,
  renderCard,
  isItemDraggable,
}: KanbanBoardProps<T>) {
  const [activeItem, setActiveItem] = useState<T | null>(null)

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } })
  )

  const handleDragStart = (event: DragStartEvent) => {
    setActiveItem((event.active.data.current?.item as T) ?? null)
    document.body.classList.add('kanban-dragging')
  }

  const handleDragCancel = () => {
    setActiveItem(null)
    document.body.classList.remove('kanban-dragging')
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setActiveItem(null)
    document.body.classList.remove('kanban-dragging')
    if (!over) return
    const currentColumnId = active.data.current?.columnId as string
    const nextColumnId = over.id as string
    if (nextColumnId !== currentColumnId) {
      onMoveItem(active.id as string, nextColumnId)
    }
  }

  return (
    <DndContext
      sensors={sensors}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      <div className="flex w-full gap-4 overflow-x-auto pb-4">
        {columns.map((column) => (
          <KanbanColumn
            key={column.id}
            column={column}
            getItemId={getItemId}
            renderCard={renderCard}
            isItemDraggable={isItemDraggable}
          />
        ))}
      </div>
      <DragOverlay
        dropAnimation={null}
        className="cursor-grabbing select-none"
      >
        {activeItem ? (
          <div className="rotate-2 scale-[1.02] opacity-90 shadow-xl ring-1 ring-border">
            {renderCard(activeItem)}
          </div>
        ) : null}
      </DragOverlay>
    </DndContext>
  )
}

function KanbanColumn<T>({
  column,
  getItemId,
  renderCard,
  isItemDraggable,
}: {
  column: ColumnConfig<T>
  getItemId: (item: T) => string
  renderCard: (item: T) => React.ReactNode
  isItemDraggable?: (item: T) => boolean
}) {
  const { setNodeRef, isOver } = useDroppable({ id: column.id })

  return (
    <div
      className={cn(
        'flex min-w-[200px] flex-1 flex-col rounded-lg border bg-muted/20 transition-colors',
        isOver && 'border-primary/50 bg-primary/5'
      )}
    >
      <div className="flex items-center gap-2 border-b px-3 py-2">
        {column.title}
        <span className="ml-auto text-xs text-muted-foreground">
          {column.items.length}
        </span>
      </div>
      <div ref={setNodeRef} className="flex flex-1 flex-col gap-2 p-2">
        {column.items.length === 0 ? (
          <p className="px-1 py-4 text-center text-xs text-muted-foreground">
            {column.emptyMessage ?? 'Nenhum'}
          </p>
        ) : (
          column.items.map((item) => (
            <DraggableCard
              key={getItemId(item)}
              id={getItemId(item)}
              columnId={column.id}
              item={item}
              disabled={!!isItemDraggable && !isItemDraggable(item)}
            >
              {renderCard(item)}
            </DraggableCard>
          ))
        )}
      </div>
    </div>
  )
}

function DraggableCard<T>({
  id,
  columnId,
  item,
  children,
  disabled,
}: {
  id: string
  columnId: string
  item: T
  children: React.ReactNode
  disabled?: boolean
}) {
  const { setNodeRef, listeners, attributes, isDragging } = useDraggable({
    id,
    data: { item, columnId },
    disabled,
  })

  return (
    <div
      ref={setNodeRef}
      {...listeners}
      {...attributes}
      className={cn(
        'cursor-grab touch-none active:cursor-grabbing',
        disabled && 'cursor-default',
        isDragging && 'opacity-0'
      )}
    >
      {children}
    </div>
  )
}
