import { type ClassValue, clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: string | Date) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(date))
}

export function formatDateTime(date: string | Date) {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(date))
}

export function isOverdue(deadline: string | Date) {
  return new Date(deadline) < new Date()
}

export function getPriorityColor(priority: 'low' | 'medium' | 'high') {
  switch (priority) {
    case 'high':
      return 'text-error-600 bg-error-50 border-error-200'
    case 'medium':
      return 'text-warning-600 bg-warning-50 border-warning-200'
    case 'low':
      return 'text-success-600 bg-success-50 border-success-200'
    default:
      return 'text-gray-600 bg-gray-50 border-gray-200'
  }
}

export function getStatusColor(status: 'todo' | 'in-progress' | 'done') {
  switch (status) {
    case 'todo':
      return 'text-gray-600 bg-gray-50 border-gray-200'
    case 'in-progress':
      return 'text-warning-600 bg-warning-50 border-warning-200'
    case 'done':
      return 'text-success-600 bg-success-50 border-success-200'
    default:
      return 'text-gray-600 bg-gray-50 border-gray-200'
  }
}

export function truncateText(text: string, maxLength: number = 100) {
  if (text.length <= maxLength) return text
  return text.slice(0, maxLength) + '...'
}
