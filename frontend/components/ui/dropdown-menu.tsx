import React, { useState, useRef, useEffect } from 'react'
import { cn } from '@/lib/utils'

interface DropdownMenuProps {
  children: React.ReactNode
}

interface DropdownMenuTriggerProps {
  asChild?: boolean
  children: React.ReactNode
}

interface DropdownMenuContentProps {
  align?: 'start' | 'center' | 'end'
  children: React.ReactNode
  className?: string
}

interface DropdownMenuItemProps {
  children: React.ReactNode
  onClick?: () => void
  className?: string
}

export function DropdownMenu({ children }: DropdownMenuProps) {
  const [isOpen, setIsOpen] = useState(false)
  const triggerRef = useRef<HTMLDivElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        triggerRef.current &&
        contentRef.current &&
        !triggerRef.current.contains(event.target as Node) &&
        !contentRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false)
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [isOpen])

  return (
    <div className="relative inline-block text-left">
      {React.Children.map(children, (child) => {
        if (React.isValidElement(child)) {
          if (child.type === DropdownMenuTrigger) {
            return React.cloneElement(child, {
              ref: triggerRef,
              onClick: () => setIsOpen(!isOpen),
              isOpen,
            } as any)
          } else if (child.type === DropdownMenuContent && isOpen) {
            return React.cloneElement(child, {
              ref: contentRef,
              isOpen,
            } as any)
          }
        }
        return child
      })}
    </div>
  )
}

export const DropdownMenuTrigger = React.forwardRef<
  HTMLDivElement,
  DropdownMenuTriggerProps & { onClick?: () => void; isOpen?: boolean }
>(({ asChild, children, onClick, isOpen, ...props }, ref) => {
  if (asChild && React.isValidElement(children)) {
    return React.cloneElement(children, {
      ref,
      onClick,
      ...props,
    } as any)
  }

  return (
    <div ref={ref} onClick={onClick} {...props}>
      {children}
    </div>
  )
})

DropdownMenuTrigger.displayName = 'DropdownMenuTrigger'

export function DropdownMenuContent({
  align = 'end',
  children,
  className,
  isOpen,
}: DropdownMenuContentProps & { isOpen?: boolean }) {
  if (!isOpen) return null

  const alignmentClasses = {
    start: 'left-0',
    center: 'left-1/2 transform -translate-x-1/2',
    end: 'right-0',
  }

  return (
    <div
      className={cn(
        'absolute z-50 mt-1 w-56 rounded-md border border-gray-200 bg-white shadow-lg',
        alignmentClasses[align],
        className
      )}
    >
      <div className="py-1">
        {children}
      </div>
    </div>
  )
}

export function DropdownMenuItem({
  children,
  onClick,
  className,
}: DropdownMenuItemProps) {
  return (
    <button
      className={cn(
        'relative flex w-full cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-gray-100 focus:bg-gray-100 data-[disabled]:pointer-events-none data-[disabled]:opacity-50',
        className
      )}
      onClick={onClick}
    >
      {children}
    </button>
  )
}
