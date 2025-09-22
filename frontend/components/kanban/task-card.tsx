'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { formatDate, isOverdue } from '@/lib/utils'
import { 
  Calendar, 
  MoreHorizontal, 
  Edit, 
  Trash2,
  AlertTriangle
} from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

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

interface TaskCardProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (task: Task) => void
}

export function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  const [isHovered, setIsHovered] = useState(false)

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'border-l-error-500 bg-error-50'
      case 'medium':
        return 'border-l-warning-500 bg-warning-50'
      case 'low':
        return 'border-l-success-500 bg-success-50'
      default:
        return 'border-l-gray-300'
    }
  }

  const isTaskOverdue = task.deadline && isOverdue(task.deadline) && task.status !== 'done'

  return (
    <Card
      className={`cursor-pointer transition-all duration-200 hover:shadow-md border-l-4 ${getPriorityColor(task.priority)} ${
        isTaskOverdue ? 'ring-2 ring-error-200' : ''
      }`}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <h4 className="font-medium text-gray-900 text-sm leading-tight">
            {task.title}
          </h4>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="ghost" 
                size="sm" 
                className={`h-6 w-6 p-0 opacity-0 transition-opacity ${
                  isHovered ? 'opacity-100' : ''
                }`}
              >
                <MoreHorizontal className="h-3 w-3" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(task)}>
                <Edit className="mr-2 h-3 w-3" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem 
                onClick={() => onDelete(task)}
                className="text-error-600"
              >
                <Trash2 className="mr-2 h-3 w-3" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {task.description && (
          <p className="text-xs text-gray-600 mb-3 line-clamp-2">
            {task.description}
          </p>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <PriorityBadge priority={task.priority} />
            {isTaskOverdue && (
              <Badge variant="error" size="sm">
                <AlertTriangle className="mr-1 h-3 w-3" />
                Overdue
              </Badge>
            )}
          </div>

          {task.deadline && (
            <div className="flex items-center text-xs text-gray-500">
              <Calendar className="mr-1 h-3 w-3" />
              {formatDate(task.deadline)}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

interface PriorityBadgeProps {
  priority: 'low' | 'medium' | 'high'
}

function PriorityBadge({ priority }: PriorityBadgeProps) {
  const config = {
    low: { variant: 'success' as const, label: 'Low' },
    medium: { variant: 'warning' as const, label: 'Med' },
    high: { variant: 'error' as const, label: 'High' },
  }

  const { variant, label } = config[priority]

  return (
    <Badge variant={variant} size="sm">
      {label}
    </Badge>
  )
}
