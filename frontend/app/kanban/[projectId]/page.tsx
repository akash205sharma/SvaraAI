'use client'

import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { KanbanColumn } from '@/components/kanban/kanban-column'
import { TaskForm } from '@/components/kanban/task-form'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { api } from '@/lib/api'
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent } from '@dnd-kit/core'
import { Plus, ArrowLeft, FolderOpen } from 'lucide-react'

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

interface Project {
  _id: string
  name: string
  description: string
}

const columns = [
  { id: 'todo', title: 'Todo', status: 'todo' as const },
  { id: 'in-progress', title: 'In Progress', status: 'in-progress' as const },
  { id: 'done', title: 'Done', status: 'done' as const },
]

export default function KanbanPage() {
  const params = useParams()
  const router = useRouter()
  const projectId = params.projectId as string

  const [project, setProject] = useState<Project | null>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<Task | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null)
  const [activeTask, setActiveTask] = useState<Task | null>(null)

  useEffect(() => {
    if (projectId) {
      fetchProjectAndTasks()
    }
  }, [projectId])

  const fetchProjectAndTasks = async () => {
    try {
      const [projectResponse, tasksResponse] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/tasks/project/${projectId}`)
      ])
      
      setProject(projectResponse.data.data.project)
      setTasks(tasksResponse.data.data.tasks)
    } catch (error) {
      console.error('Failed to fetch project and tasks:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateTask = async (data: {
    title: string
    description: string
    status: 'todo' | 'in-progress' | 'done'
    priority: 'low' | 'medium' | 'high'
    deadline: string
  }) => {
    try {
      setFormLoading(true)
      const response = await api.post('/tasks', {
        ...data,
        projectId,
        deadline: data.deadline || undefined,
      })
      setTasks(prev => [...prev, response.data.data.task])
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to create task')
    } finally {
      setFormLoading(false)
    }
  }

  const handleEditTask = async (data: {
    title: string
    description: string
    status: 'todo' | 'in-progress' | 'done'
    priority: 'low' | 'medium' | 'high'
    deadline: string
  }) => {
    if (!editingTask) return

    try {
      setFormLoading(true)
      const response = await api.put(`/tasks/${editingTask._id}`, {
        ...data,
        deadline: data.deadline || undefined,
      })
      setTasks(prev =>
        prev.map(task =>
          task._id === editingTask._id ? response.data.data.task : task
        )
      )
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update task')
    } finally {
      setFormLoading(false)
    }
  }

  const handleDeleteTask = async () => {
    if (!taskToDelete) return

    try {
      await api.delete(`/tasks/${taskToDelete._id}`)
      setTasks(prev => prev.filter(task => task._id !== taskToDelete._id))
      setDeleteConfirmOpen(false)
      setTaskToDelete(null)
    } catch (error: any) {
      console.error('Failed to delete task:', error)
    }
  }

  const handleDragStart = (event: DragStartEvent) => {
    const task = tasks.find(task => task._id === event.active.id)
    setActiveTask(task || null)
  }

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event
    setActiveTask(null)

    if (!over || active.id === over.id) return

    const taskId = active.id as string
    const newStatus = over.id as 'todo' | 'in-progress' | 'done'

    // Optimistic update
    setTasks(prev =>
      prev.map(task =>
        task._id === taskId ? { ...task, status: newStatus } : task
      )
    )

    try {
      await api.patch(`/tasks/${taskId}/status`, { status: newStatus })
    } catch (error) {
      // Revert optimistic update on error
      setTasks(prev =>
        prev.map(task =>
          task._id === taskId ? { ...task, status: tasks.find(t => t._id === taskId)?.status || 'todo' } : task
        )
      )
      console.error('Failed to update task status:', error)
    }
  }

  const openEditForm = (task: Task) => {
    setEditingTask(task)
    setIsFormOpen(true)
  }

  const openDeleteConfirm = (task: Task) => {
    setTaskToDelete(task)
    setDeleteConfirmOpen(true)
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setEditingTask(null)
  }

  const getTasksByStatus = (status: string) => {
    return tasks.filter(task => task.status === status)
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading kanban board...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!project) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <FolderOpen className="h-16 w-16 mx-auto text-gray-300 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Project not found</h3>
          <p className="text-gray-600 mb-6">The project you're looking for doesn't exist or you don't have access to it.</p>
          <Button onClick={() => router.push('/projects')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Projects
          </Button>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => router.push('/projects')}
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Projects
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{project.name}</h1>
              {project.description && (
                <p className="text-gray-600">{project.description}</p>
              )}
            </div>
          </div>
          <Button onClick={() => setIsFormOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Task
          </Button>
        </div>

        {/* Kanban Board */}
        <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {columns.map((column) => (
              <KanbanColumn
                key={column.id}
                id={column.id}
                title={column.title}
                status={column.status}
                tasks={getTasksByStatus(column.status)}
                onEditTask={openEditForm}
                onDeleteTask={openDeleteConfirm}
              />
            ))}
          </div>
          
          <DragOverlay>
            {activeTask ? (
              <div className="bg-white p-4 rounded-lg shadow-lg border border-gray-200 opacity-90">
                <h4 className="font-medium text-sm">{activeTask.title}</h4>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>

        {/* Task Form Modal */}
        <TaskForm
          isOpen={isFormOpen}
          onClose={closeForm}
          onSubmit={editingTask ? handleEditTask : handleCreateTask}
          task={editingTask}
          loading={formLoading}
        />

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={deleteConfirmOpen}
          onClose={() => {
            setDeleteConfirmOpen(false)
            setTaskToDelete(null)
          }}
          title="Delete Task"
          size="sm"
        >
          <div className="space-y-4">
            <p className="text-gray-600">
              Are you sure you want to delete "{taskToDelete?.title}"? This action cannot be undone.
            </p>
            <div className="flex justify-end space-x-3">
              <Button
                variant="secondary"
                onClick={() => {
                  setDeleteConfirmOpen(false)
                  setTaskToDelete(null)
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDeleteTask}
              >
                Delete Task
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  )
}
