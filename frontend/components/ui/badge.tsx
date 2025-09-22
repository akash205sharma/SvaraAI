import React from 'react'
import { cn } from '@/lib/utils'

interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info'
  size?: 'sm' | 'md'
}

export function Badge({
  className,
  variant = 'default',
  size = 'md',
  children,
  ...props
}: BadgeProps) {
  const baseClasses = 'inline-flex items-center rounded-full font-medium'
  
  const variantClasses = {
    default: 'bg-gray-100 text-gray-800',
    success: 'bg-success-100 text-success-800',
    warning: 'bg-warning-100 text-warning-800',
    error: 'bg-error-100 text-error-800',
    info: 'bg-primary-100 text-primary-800',
  }
  
  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-2.5 py-0.5 text-xs',
  }

  return (
    <span
      className={cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        className
      )}
      {...props}
    >
      {children}
    </span>
  )
}

interface StatusBadgeProps extends Omit<BadgeProps, 'variant'> {
  status: 'todo' | 'in-progress' | 'done'
}

export function StatusBadge({ status, ...props }: StatusBadgeProps) {
  const statusConfig = {
    todo: { variant: 'default' as const, label: 'Todo' },
    'in-progress': { variant: 'warning' as const, label: 'In Progress' },
    done: { variant: 'success' as const, label: 'Done' },
  }

  const config = statusConfig[status]

  return (
    <Badge variant={config.variant} {...props}>
      {config.label}
    </Badge>
  )
}

interface PriorityBadgeProps extends Omit<BadgeProps, 'variant'> {
  priority: 'low' | 'medium' | 'high'
}

export function PriorityBadge({ priority, ...props }: PriorityBadgeProps) {
  const priorityConfig = {
    low: { variant: 'success' as const, label: 'Low' },
    medium: { variant: 'warning' as const, label: 'Medium' },
    high: { variant: 'error' as const, label: 'High' },
  }

  const config = priorityConfig[priority]

  return (
    <Badge variant={config.variant} {...props}>
      {config.label}
    </Badge>
  )
}
