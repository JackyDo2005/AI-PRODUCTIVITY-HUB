import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date)
}

export function formatTime(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(date)
}

export function getPriorityColor(priority: 'urgent-important' | 'not-urgent-important' | 'urgent-not-important' | 'not-urgent-not-important'): string {
  switch (priority) {
    case 'urgent-important':
      return 'bg-red-500'
    case 'not-urgent-important':
      return 'bg-yellow-500'
    case 'urgent-not-important':
      return 'bg-orange-500'
    case 'not-urgent-not-important':
      return 'bg-green-500'
    default:
      return 'bg-gray-500'
  }
}

export function getPriorityLabel(priority: 'urgent-important' | 'not-urgent-important' | 'urgent-not-important' | 'not-urgent-not-important'): string {
  switch (priority) {
    case 'urgent-important':
      return 'Urgent & Important'
    case 'not-urgent-important':
      return 'Not Urgent & Important'
    case 'urgent-not-important':
      return 'Urgent & Not Important'
    case 'not-urgent-not-important':
      return 'Not Urgent & Not Important'
    default:
      return 'Unknown Priority'
  }
}
