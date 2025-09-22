'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { DashboardLayout } from '@/components/layout/dashboard-layout'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { api } from '@/lib/api'
import { formatDate } from '@/lib/utils'
import { 
  FolderOpen, 
  CheckSquare, 
  Clock, 
  AlertTriangle,
  Plus,
  TrendingUp,
  Calendar
} from 'lucide-react'
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface DashboardStats {
  projects: {
    totalProjects: number
    projectsWithTasks: number
    recentProjects: Array<{
      _id: string
      name: string
      createdAt: string
    }>
  }
  tasks: {
    totalTasks: number
    tasksByStatus: {
      todo?: number
      'in-progress'?: number
      done?: number
    }
    tasksByPriority: {
      low?: number
      medium?: number
      high?: number
    }
    overdueTasks: number
  }
}

interface OverdueTask {
  _id: string
  title: string
  deadline: string
  priority: 'low' | 'medium' | 'high'
  projectId: {
    _id: string
    name: string
  }
}

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [overdueTasks, setOverdueTasks] = useState<OverdueTask[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [projectsResponse, tasksResponse, overdueResponse] = await Promise.all([
        api.get('/projects/stats'),
        api.get('/tasks/stats'),
        api.get('/tasks?overdue=true')
      ])

      setStats({
        projects: projectsResponse.data.data.stats,
        tasks: tasksResponse.data.data.stats,
      })
      setOverdueTasks(overdueResponse.data.data.tasks.slice(0, 5))
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (!stats) {
    return (
      <DashboardLayout>
        <div className="text-center py-12">
          <p className="text-gray-600">Failed to load dashboard data</p>
        </div>
      </DashboardLayout>
    )
  }

  const statusData = [
    { name: 'Todo', value: stats.tasks.tasksByStatus.todo || 0, color: '#6b7280' },
    { name: 'In Progress', value: stats.tasks.tasksByStatus['in-progress'] || 0, color: '#f59e0b' },
    { name: 'Done', value: stats.tasks.tasksByStatus.done || 0, color: '#22c55e' },
  ].filter(item => item.value > 0)

  const priorityData = [
    { name: 'Low', value: stats.tasks.tasksByPriority.low || 0, color: '#22c55e' },
    { name: 'Medium', value: stats.tasks.tasksByPriority.medium || 0, color: '#f59e0b' },
    { name: 'High', value: stats.tasks.tasksByPriority.high || 0, color: '#ef4444' },
  ].filter(item => item.value > 0)

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between text-black">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
            <p className="text-gray-600">Welcome back! Here's what's happening with your projects.</p>
          </div>
          <Button onClick={() => router.push('/projects')}>
            <Plus className="mr-2 h-4 w-4" />
            New Project
          </Button>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Projects</CardTitle>
              <FolderOpen className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.projects.totalProjects}</div>
              <p className="text-xs text-gray-600">
                {stats.projects.projectsWithTasks} with tasks
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
              <CheckSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.tasks.totalTasks}</div>
              <p className="text-xs text-gray-600">
                {stats.tasks.tasksByStatus.done || 0} completed
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">In Progress</CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {stats.tasks.tasksByStatus['in-progress'] || 0}
              </div>
              <p className="text-xs text-gray-600">
                {stats.tasks.tasksByStatus.todo || 0} pending
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overdue</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-error-600">
                {stats.tasks.overdueTasks}
              </div>
              <p className="text-xs text-gray-600">
                Need attention
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Charts and Recent Activity */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Tasks by Status */}
          <Card>
            <CardHeader>
              <CardTitle>Tasks by Status</CardTitle>
              <CardDescription>Distribution of tasks across different statuses</CardDescription>
            </CardHeader>
            <CardContent>
              {statusData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-gray-500">
                  No tasks yet
                </div>
              )}
            </CardContent>
          </Card>

          {/* Tasks by Priority */}
          <Card>
            <CardHeader>
              <CardTitle>Tasks by Priority</CardTitle>
              <CardDescription>Distribution of tasks by priority level</CardDescription>
            </CardHeader>
            <CardContent>
              {priorityData.length > 0 ? (
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={priorityData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="value" fill="#3b82f6" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-[300px] text-gray-500">
                  No tasks yet
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Recent Projects and Overdue Tasks */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Projects */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Projects</CardTitle>
              <CardDescription>Your latest projects</CardDescription>
            </CardHeader>
            <CardContent>
              {stats.projects.recentProjects.length > 0 ? (
                <div className="space-y-4">
                  {stats.projects.recentProjects.map((project) => (
                    <div
                      key={project._id}
                      className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50 cursor-pointer"
                      onClick={() => router.push(`/kanban/${project._id}`)}
                    >
                      <div>
                        <h4 className="font-medium text-gray-900">{project.name}</h4>
                        <p className="text-sm text-gray-600">
                          Created {formatDate(project.createdAt)}
                        </p>
                      </div>
                      <Button variant="ghost" size="sm">
                        <TrendingUp className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <FolderOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No projects yet</p>
                  <Button
                    className="mt-4"
                    onClick={() => router.push('/projects')}
                  >
                    Create your first project
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Overdue Tasks */}
          <Card>
            <CardHeader>
              <CardTitle>Overdue Tasks</CardTitle>
              <CardDescription>Tasks that need immediate attention</CardDescription>
            </CardHeader>
            <CardContent>
              {overdueTasks.length > 0 ? (
                <div className="space-y-4">
                  {overdueTasks.map((task) => (
                    <div
                      key={task._id}
                      className="flex items-center justify-between p-3 border border-error-200 rounded-lg bg-error-50"
                    >
                      <div>
                        <h4 className="font-medium text-gray-900">{task.title}</h4>
                        <div className="flex items-center space-x-2 mt-1">
                          <Badge variant={task.priority === 'high' ? 'error' : task.priority === 'medium' ? 'warning' : 'success'}>
                            {task.priority}
                          </Badge>
                          <span className="text-sm text-gray-600">
                            Due {formatDate(task.deadline)}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mt-1">
                          {task.projectId.name}
                        </p>
                      </div>
                      <Calendar className="h-5 w-5 text-error-500" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <CheckSquare className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No overdue tasks</p>
                  <p className="text-sm">Great job staying on top of deadlines!</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
