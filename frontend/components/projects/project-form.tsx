'use client'

import React from 'react'
import { useForm } from 'react-hook-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Modal } from '@/components/ui/modal'

interface ProjectFormData {
  name: string
  description: string
}

interface Project {
  _id?: string
  name: string
  description: string
}

interface ProjectFormProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: ProjectFormData) => Promise<void>
  project?: Project | null
  loading?: boolean
}

export function ProjectForm({ 
  isOpen, 
  onClose, 
  onSubmit, 
  project, 
  loading = false 
}: ProjectFormProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProjectFormData>({
    defaultValues: {
      name: project?.name || '',
      description: project?.description || '',
    },
  })

  // Reset form when project changes
  React.useEffect(() => {
    if (project) {
      reset({
        name: project.name,
        description: project.description,
      })
    } else {
      reset({
        name: '',
        description: '',
      })
    }
  }, [project, reset])

  const handleFormSubmit = async (data: ProjectFormData) => {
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
      title={project ? 'Edit Project' : 'Create New Project'}
      size="md"
    >
      <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
        <Input
          label="Project Name"
          placeholder="Enter project name"
          {...register('name', {
            required: 'Project name is required',
            minLength: {
              value: 2,
              message: 'Project name must be at least 2 characters',
            },
            maxLength: {
              value: 100,
              message: 'Project name cannot exceed 100 characters',
            },
          })}
          error={errors.name?.message}
        />

        <Textarea
          label="Description"
          placeholder="Enter project description (optional)"
          rows={4}
          {...register('description', {
            maxLength: {
              value: 500,
              message: 'Description cannot exceed 500 characters',
            },
          })}
          error={errors.description?.message}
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
            {project ? 'Update Project' : 'Create Project'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}
