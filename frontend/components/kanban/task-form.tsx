'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Select } from '@/components/ui/select'
import { Modal } from '@/components/ui/modal'

interface TaskFormData {
  title: string
  description: string
  status: 'todo' | 'in-progress' | 'done'
  priority: 'low' | 'medium' | 'high'
  deadline: string
}

interface Task {
  _id?: string
  title: string
  description: string
  status: 'todo' | 'in-progress' | 'done'
  priority: 'low' | 'medium' | 'high'
  deadline?: string
}

interface TaskFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: TaskFormData) => Promise<void>
  task?: Task | null
  loading?: boolean
}

const statusOptions = [
  { value: 'todo', label: 'Todo' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'done', label: 'Done' },
]

const priorityOptions = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
]

export function TaskForm({ 
  isOpen, 
  onClose, 
  onSubmit, 
  task, 
  loading = false 
}: TaskFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<TaskFormData>({
    defaultValues: {
      title: task?.title || '',
      description: task?.description || '',
      status: task?.status || 'todo',
      priority: task?.priority || 'medium',
      deadline: task?.deadline ? task.deadline.split('T')[0] : '',
    },
  })

  // Reset form when task changes
  React.useEffect(() => {
    if (task) {
      reset({
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        deadline: task.deadline ? task.deadline.split('T')[0] : '',
      })
    } else {
      reset({
        title: '',
        description: '',
        status: 'todo',
        priority: 'medium',
        deadline: '',
      })
    }
  }, [task, reset])

  const handleFormSubmit = async (data: TaskFormData) => {
    try {
      await onSubmit(data)
      reset()
      onClose()
    } catch (error) {
      // Error handling is done in parent component
    }
  }

  const handleClose = () => {
    reset()
    onClose()
  }

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title={task ? 'Edit Task' : 'Create New Task'}
      size="md"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        <Input
          label="Task Title"
          placeholder="Enter task title"
          {...register('title', {
            required: 'Task title is required',
            minLength: {
              value: 2,
              message: 'Task title must be at least 2 characters',
            },
            maxLength: {
              value: 200,
              message: 'Task title cannot exceed 200 characters',
            },
          })}
          error={errors.title?.message}
        />

        <Textarea
          label="Description"
          placeholder="Enter task description (optional)"
          rows={4}
          {...register('description', {
            maxLength: {
              value: 1000,
              message: 'Description cannot exceed 1000 characters',
            },
          })}
          error={errors.description?.message}
        />

        <div className="grid grid-cols-2 gap-4">
          <Select
            label="Status"
            options={statusOptions}
            value={watch('status')}
            onChange={(value) => setValue('status', value as any)}
            error={errors.status?.message}
          />

          <Select
            label="Priority"
            options={priorityOptions}
            value={watch('priority')}
            onChange={(value) => setValue('priority', value as any)}
            error={errors.priority?.message}
          />
        </div>

        <Input
          label="Deadline"
          type="date"
          {...register('deadline', {
            validate: (value) => {
              if (!value) return true // Deadline is optional
              const deadline = new Date(value)
              const today = new Date()
              today.setHours(0, 0, 0, 0)
              return deadline >= today || 'Deadline must be in the future'
            },
          })}
          error={errors.deadline?.message}
        />

        <div className="flex justify-end space-x-3">
          <Button
            type="button"
            variant="secondary"
            onClick={handleClose}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button
            type="submit"
            loading={loading}
            disabled={loading}
          >
            {task ? 'Update Task' : 'Create Task'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
