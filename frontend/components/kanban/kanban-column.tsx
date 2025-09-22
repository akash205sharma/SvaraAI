'use client'

import { useDroppable } from '@dnd-kit/core'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { TaskCard } from './task-card'

interface Task {
  _id: string
  title: string
  description: string
  status: 'todo' | 'in-progress' | 'done'
  priority: 'low' | 'medium' | 'high'
  deadline?: string
  createdAt: string
  updatedAt: string
}

interface KanbanColumnProps {
  id: string
  title: string
  status: 'todo' | 'in-progress' | 'done'
  tasks: Task[]
  onEditTask: (task: Task) => void
  onDeleteTask: (task: Task) => void
}

export function KanbanColumn({ 
  id, 
  title, 
  status, 
  tasks, 
  onEditTask, 
  onDeleteTask 
}: KanbanColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id,
  })

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'todo':
        return 'border-gray-200'
      case 'in-progress':
        return 'border-warning-200'
      case 'done':
        return 'border-success-200'
      default:
        return 'border-gray-200'
    }
  }

  const getHeaderColor = (status: string) => {
    switch (status) {
      case 'todo':
        return 'bg-gray-50'
      case 'in-progress':
        return 'bg-warning-50'
      case 'done':
        return 'bg-success-50'
      default:
        return 'bg-gray-50'
    }
  }

  return (
    <div className="flex-1 min-w-0">
      <Card className={`h-full border-2 ${getStatusColor(status)} ${
        isOver ? 'ring-2 ring-primary-300' : ''
      }`}>
        <CardHeader className={`pb-3 ${getHeaderColor(status)}`}>
          <div className="flex items-center justify-between">
            <CardTitle className="text-sm font-medium text-gray-900">
              {title}
            </CardTitle>
            <Badge variant="default" size="sm">
              {tasks.length}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="p-3">
          <div
            ref={setNodeRef}
            className="space-y-3 min-h-[400px]"
          >
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
            {tasks.length === 0 && (
              <div className="flex items-center justify-center h-32 text-gray-500 text-sm">
                No tasks in this column
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
