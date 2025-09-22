'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { ProjectCard } from '@/components/projects/project-card'
import { ProjectForm } from '@/components/projects/project-form'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'
import { api } from '@/lib/api'
import { Plus, Search, FolderOpen } from 'lucide-react'

interface Project {
  _id: string
  name: string
  description: string
  createdAt: string
  updatedAt: string
  taskCount: number
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [filteredProjects, setFilteredProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingProject, setEditingProject] = useState<Project | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null)
  const router = useRouter()

  useEffect(() => {
    fetchProjects()
  }, [])

  useEffect(() => {
    // Filter projects based on search query
    const filtered = projects.filter(project =>
      project.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      project.description.toLowerCase().includes(searchQuery.toLowerCase())
    )
    setFilteredProjects(filtered)
  }, [projects, searchQuery])

  const fetchProjects = async () => {
    try {
      const response = await api.get('/projects')
      setProjects(response.data.data.projects)
    } catch (error) {
      console.error('Failed to fetch projects:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCreateProject = async (data: { name: string; description: string }) => {
    try {
      setFormLoading(true)
      const response = await api.post('/projects', data)
      setProjects(prev => [response.data.data.project, ...prev])
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to create project')
    } finally {
      setFormLoading(false)
    }
  }

  const handleEditProject = async (data: { name: string; description: string }) => {
    if (!editingProject) return

    try {
      setFormLoading(true)
      const response = await api.put(`/projects/${editingProject._id}`, data)
      setProjects(prev =>
        prev.map(project =>
          project._id === editingProject._id ? response.data.data.project : project
        )
      )
    } catch (error: any) {
      throw new Error(error.response?.data?.message || 'Failed to update project')
    } finally {
      setFormLoading(false)
    }
  }

  const handleDeleteProject = async () => {
    if (!projectToDelete) return

    try {
      await api.delete(`/projects/${projectToDelete._id}`)
      setProjects(prev => prev.filter(project => project._id !== projectToDelete._id))
      setDeleteConfirmOpen(false)
      setProjectToDelete(null)
    } catch (error: any) {
      console.error('Failed to delete project:', error)
    }
  }

  const openEditForm = (project: Project) => {
    setEditingProject(project)
    setIsFormOpen(true)
  }

  const openDeleteConfirm = (project: Project) => {
    setProjectToDelete(project)
    setDeleteConfirmOpen(true)
  }

  const handleViewKanban = (project: Project) => {
    router.push(`/kanban/${project._id}`)
  }

  const closeForm = () => {
    setIsFormOpen(false)
    setEditingProject(null)
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading projects...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Projects</h1>
            <p className="text-gray-600">Manage your projects and track progress</p>
          </div>
          <Button onClick={() => setIsFormOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </Button>
        </div>

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Search projects..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Projects Grid */}
        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project._id}
                project={project}
                onEdit={openEditForm}
                onDelete={openDeleteConfirm}
                onViewKanban={handleViewKanban}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <FolderOpen className="h-16 w-16 mx-auto text-gray-300 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {searchQuery ? 'No projects found' : 'No projects yet'}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchQuery
                ? 'Try adjusting your search terms'
                : 'Get started by creating your first project'
              }
            </p>
            {!searchQuery && (
              <Button onClick={() => setIsFormOpen(true)}>
                <Plus className="mr-2 h-4 w-4" />
                Create Project
              </Button>
            )}
          </div>
        )}

        {/* Project Form Modal */}
        <ProjectForm
          isOpen={isFormOpen}
          onClose={closeForm}
          onSubmit={editingProject ? handleEditProject : handleCreateProject}
          project={editingProject}
          loading={formLoading}
        />

        {/* Delete Confirmation Modal */}
        <Modal
          isOpen={deleteConfirmOpen}
          onClose={() => {
            setDeleteConfirmOpen(false)
            setProjectToDelete(null)
          }}
          title="Delete Project"
          size="sm"
        >
          <div className="space-y-4">
            <p className="text-gray-600">
              Are you sure you want to delete "{projectToDelete?.name}"? This action cannot be undone and will also delete all associated tasks.
            </p>
            <div className="flex justify-end space-x-3">
              <Button
                variant="secondary"
                onClick={() => {
                  setDeleteConfirmOpen(false)
                  setProjectToDelete(null)
                }}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={handleDeleteProject}
              >
                Delete Project
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  )
}
