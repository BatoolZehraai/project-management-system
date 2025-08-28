import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { PlusIcon, FolderIcon, ClockIcon } from '@heroicons/react/24/outline'
import { useUser } from '@clerk/clerk-react'
import toast from 'react-hot-toast'
import ProjectModal from '../components/ProjectModal'

interface Project {
  _id: string
  title: string
  description: string
  status: string
  createdAt: string
  tasks?: Task[]
}

interface Task {
  _id: string
  title: string
  status: string
  priority: string
  dueDate?: string
}

export default function Dashboard() {
  const { user } = useUser()
  const [projects, setProjects] = useState<Project[]>([])
  const [recentTasks, setRecentTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [isProjectModalOpen, setIsProjectModalOpen] = useState(false)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      // Mock data for now - replace with actual API calls
      setProjects([
        {
          _id: '1',
          title: 'Website Redesign',
          description: 'Complete redesign of company website',
          status: 'active',
          createdAt: new Date().toISOString(),
        },
        {
          _id: '2',
          title: 'Mobile App Development',
          description: 'Build iOS and Android mobile application',
          status: 'active',
          createdAt: new Date().toISOString(),
        }
      ])

      setRecentTasks([
        {
          _id: '1',
          title: 'Design homepage mockup',
          status: 'in_progress',
          priority: 'high',
          dueDate: new Date(Date.now() + 86400000).toISOString(),
        },
        {
          _id: '2',
          title: 'Setup development environment',
          status: 'todo',
          priority: 'medium',
        }
      ])
    } catch (error) {
      toast.error('Failed to load dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800'
      case 'on_hold': return 'bg-yellow-100 text-yellow-800'
      case 'completed': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800'
      case 'medium': return 'bg-yellow-100 text-yellow-800'
      case 'low': return 'bg-green-100 text-green-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  return (
    <div>
      <div className="md:flex md:items-center md:justify-between">
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold leading-7 text-gray-900 sm:truncate sm:text-3xl sm:tracking-tight">
            Welcome back, {user?.firstName}!
          </h2>
        </div>
        <div className="mt-4 flex md:ml-4 md:mt-0">
          <button
            onClick={() => setIsProjectModalOpen(true)}
            className="btn-primary flex items-center gap-2"
          >
            <PlusIcon className="h-4 w-4" />
            New Project
          </button>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* Projects Overview */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Recent Projects</h3>
            <Link to="/projects" className="text-primary-600 hover:text-primary-500 text-sm font-medium">
              View all
            </Link>
          </div>
          <div className="space-y-4">
            {projects.map((project) => (
              <div key={project._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <FolderIcon className="h-6 w-6 text-gray-400" />
                  <div>
                    <Link
                      to={`/projects/${project._id}`}
                      className="text-sm font-medium text-gray-900 hover:text-primary-600"
                    >
                      {project.title}
                    </Link>
                    <p className="text-sm text-gray-500">{project.description}</p>
                  </div>
                </div>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(project.status)}`}>
                  {project.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Tasks */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-900">Recent Tasks</h3>
            <Link to="/tasks" className="text-primary-600 hover:text-primary-500 text-sm font-medium">
              View all
            </Link>
          </div>
          <div className="space-y-4">
            {recentTasks.map((task) => (
              <div key={task._id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <ClockIcon className="h-6 w-6 text-gray-400" />
                  <div>
                    <Link
                      to={`/tasks/${task._id}`}
                      className="text-sm font-medium text-gray-900 hover:text-primary-600"
                    >
                      {task.title}
                    </Link>
                    {task.dueDate && (
                      <p className="text-sm text-gray-500">
                        Due: {new Date(task.dueDate).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
                    {task.priority}
                  </span>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                    {task.status.replace('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Project Creation Modal */}
      <ProjectModal
        isOpen={isProjectModalOpen}
        onClose={() => setIsProjectModalOpen(false)}
        onProjectCreated={fetchDashboardData}
      />
    </div>
  )
}
