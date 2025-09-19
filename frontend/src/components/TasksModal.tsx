import { useEffect, useMemo } from 'react'
import { Button } from './ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import type { Todo } from '../types'
import { cn } from '../lib/utils'
import { useToast } from './ui/Toast'

interface TasksModalProps {
  isOpen: boolean
  title: string
  description?: string
  todos: Todo[]
  onClose: () => void
  onEditRequest: (todo: Todo) => void
  onDelete: (id: string) => void
  onToggle: (id: string) => void
}

export function TasksModal({ isOpen, title, description, todos, onClose, onEditRequest, onDelete, onToggle }: TasksModalProps) {
  const { showToast } = useToast()

  useEffect(() => {
    if (!isOpen) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [isOpen])

  const visibleTodos = useMemo(() => todos, [todos])
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-3xl glass border-white/30 shadow-2xl">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-white">{title}</CardTitle>
            {description && <p className="text-white/70 text-sm mt-1">{description}</p>}
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="text-white border-white/30 hover:bg-white/20 hover:text-white"
          >
            Close
          </Button>
        </CardHeader>
        <CardContent>
          {visibleTodos.length === 0 ? (
            <p className="text-white/70 text-center py-10">No tasks</p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {visibleTodos.map((todo) => {
                const due = todo.dueDate ? new Date(todo.dueDate) : undefined
                const completedAt = (todo as any).completedAt as Date | undefined
                return (
                  <div
                    key={todo.id}
                    className={cn(
                      "p-3 rounded-lg border transition-all duration-200",
                      todo.completed ? "bg-green-500/20 border-green-400/50" : "bg-white/10 border-white/20 hover:bg-white/20"
                    )}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className={cn("text-white font-medium", todo.completed && "line-through text-white/70")}>{todo.title}</div>
                        {todo.description && (
                          <div className="text-white/80 text-sm line-clamp-2 mt-1">{todo.description}</div>
                        )}
                        <div className="text-white/70 text-xs mt-1">
                          {due && <span>Due: {due.toLocaleString()}</span>}
                          {completedAt && (
                            <span className="ml-3">Completed on {new Date(completedAt).toLocaleString(undefined, { hour: 'numeric', minute: '2-digit' })}</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            onToggle(todo.id)
                            showToast(todo.completed ? 'Marked as incomplete' : 'Marked as complete', 'success')
                          }}
                          className={cn(
                            "bg-white text-primary hover:bg-white/90 border-white/30",
                            todo.completed && "text-green-700"
                          )}
                        >
                          {todo.completed ? 'Mark Incomplete' : 'Mark Complete'}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => onEditRequest(todo)}
                          className="bg-white text-primary hover:bg-white/90 border-white/30"
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => { onDelete(todo.id); showToast('Task deleted', 'success') }}
                          className="bg-white text-red-600 hover:bg-white/90 border-red-200"
                        >
                          Delete
                        </Button>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Edit handled by parent via CreateTaskModal reuse */}
        </CardContent>
      </Card>
    </div>
  )
}

export default TasksModal


