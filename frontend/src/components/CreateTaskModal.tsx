import React, { useState } from 'react'
import { X, Plus, Calendar, Clock, Tag } from 'lucide-react'
import { Button } from './ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { useTodoStore } from '../store/todo-store'
// removed unused cn import

interface CreateTaskModalProps {
  isOpen: boolean
  onClose: () => void
  initialTodo?: import('../types').Todo | null
}

export function CreateTaskModal({ isOpen, onClose, initialTodo = null }: CreateTaskModalProps) {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState<'urgent-important' | 'not-urgent-important' | 'urgent-not-important' | 'not-urgent-not-important'>('urgent-important')
  const [dueDate, setDueDate] = useState('')
  const [estimatedDuration, setEstimatedDuration] = useState('')
  const [durationUnit, setDurationUnit] = useState<'minutes' | 'hours'>('minutes')
  const [tags, setTags] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const { addTodo, updateTodo } = useTodoStore()

  // Prefill when editing
  React.useEffect(() => {
    if (!isOpen) return
    if (initialTodo) {
      setTitle(initialTodo.title)
      setDescription(initialTodo.description || '')
      setPriority(initialTodo.priority)
      setDueDate(initialTodo.dueDate ? new Date(initialTodo.dueDate).toISOString().slice(0, 16) : '')
      setEstimatedDuration(initialTodo.estimatedDuration ? String(initialTodo.estimatedDuration) : '')
      setDurationUnit('minutes')
      setTags((initialTodo.tags || []).join(', '))
    } else {
      setTitle('')
      setDescription('')
      setPriority('urgent-important')
      setDueDate('')
      setEstimatedDuration('')
      setDurationUnit('minutes')
      setTags('')
    }
  }, [isOpen, initialTodo])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    setIsLoading(true)
    try {
      const durationMinutes = estimatedDuration
        ? (durationUnit === 'hours' ? parseInt(estimatedDuration) * 60 : parseInt(estimatedDuration))
        : undefined

      if (initialTodo) {
        await updateTodo(initialTodo.id, {
          title: title.trim(),
          description: description.trim() || undefined,
          priority,
          dueDate: dueDate ? new Date(dueDate) : undefined,
          estimatedDuration: durationMinutes,
          tags: tags ? tags.split(',').map(tag => tag.trim()).filter(Boolean) : undefined,
        })
      } else {
        await addTodo({
          title: title.trim(),
          description: description.trim() || undefined,
          priority,
          dueDate: dueDate ? new Date(dueDate) : undefined,
          estimatedDuration: durationMinutes,
          tags: tags ? tags.split(',').map(tag => tag.trim()).filter(Boolean) : undefined,
          aiGenerated: false
        })
      }
      
      // Reset when closing
      onClose()
    } catch (error) {
      console.error('Failed to create task:', error)
    } finally {
      setIsLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md glass border-white/20 shadow-2xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="flex items-center space-x-2 text-white">
            <Plus className="w-5 h-5" />
            <span>Create New Task</span>
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="text-white/60 hover:text-white hover:bg-white/10"
          >
            <X className="w-4 h-4" />
          </Button>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Title */}
            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">
                Task Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter task title"
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
                required
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">
                Description
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Enter task description (optional)"
                rows={3}
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 resize-none"
              />
            </div>

            {/* Priority */}
            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">
                Priority
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as any)}
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-white/30"
              >
                <option value="urgent-important" className="text-gray-900">Urgent & Important</option>
                <option value="not-urgent-important" className="text-gray-900">Not Urgent & Important</option>
                <option value="urgent-not-important" className="text-gray-900">Urgent & Not Important</option>
                <option value="not-urgent-not-important" className="text-gray-900">Not Urgent & Not Important</option>
              </select>
            </div>

            {/* Due Date */}
            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">
                <Calendar className="w-4 h-4 inline mr-1" />
                Due Date
              </label>
              <input
                type="datetime-local"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-white/30"
              />
            </div>

            {/* Estimated Duration */}
            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">
                <Clock className="w-4 h-4 inline mr-1" />
                Estimated Duration
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={estimatedDuration}
                  onChange={(e) => setEstimatedDuration(e.target.value)}
                  placeholder="e.g., 30"
                  min="1"
                  className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
                />
                <select
                  value={durationUnit}
                  onChange={(e) => setDurationUnit(e.target.value as any)}
                  className="p-3 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none"
                >
                  <option value="minutes" className="text-gray-900">minutes</option>
                  <option value="hours" className="text-gray-900">hours</option>
                </select>
              </div>
            </div>

            {/* Tags */}
            <div>
              <label className="block text-white/80 text-sm font-medium mb-2">
                <Tag className="w-4 h-4 inline mr-1" />
                Tags
              </label>
              <input
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g., work, urgent, project (comma separated)"
                className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
              />
            </div>

            {/* Submit Buttons */}
            <div className="flex space-x-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1 text-white border-white/30 hover:bg-white/20 hover:text-white"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={!title.trim() || isLoading}
                className="flex-1 bg-white text-primary hover:bg-white/90 disabled:opacity-50"
              >
                {isLoading ? 'Creating...' : 'Create Task'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}
