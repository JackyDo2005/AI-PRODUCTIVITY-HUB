import React, { useMemo, useState } from 'react'
import { Target, Clock, AlertCircle, CheckCircle } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { useTodoStore } from '../store/todo-store'
import type { Todo } from '../types'
import { cn } from '../lib/utils'
import { TasksModal } from './TasksModal'
import { CreateTaskModal } from './CreateTaskModal'

interface MatrixQuadrantProps {
  title: string
  description: string
  icon: React.ReactNode
  count: number
  onOpen: () => void
  className: string
}

function MatrixQuadrant({ title, description, icon, count, onOpen, className }: MatrixQuadrantProps) {
  return (
    <Card className={cn("h-full glass", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center space-x-2 text-sm text-white">
          {icon}
          <span>{title}</span>
        </CardTitle>
        <p className="text-xs text-white/70">{description}</p>
      </CardHeader>
      <CardContent className="pt-0">
        <button
          onClick={onOpen}
          className="w-full p-4 rounded-lg border border-white/20 bg-white/10 hover:bg-white/20 transition-colors text-white text-center"
        >
          {count === 0 ? 'No tasks in this category' : `${count} task${count === 1 ? '' : 's'} in this category`}
        </button>
      </CardContent>
    </Card>
  )
}

export function PriorityMatrix() {
  const { todos, toggleTodo, deleteTodo } = useTodoStore()
  const [modalOpen, setModalOpen] = useState(false)
  const [modalTitle, setModalTitle] = useState('')
  const [modalDesc, setModalDesc] = useState<string | undefined>('')
  const [modalTodos, setModalTodos] = useState<Todo[]>([])
  const [editTodo, setEditTodo] = useState<Todo | null>(null)

  const filtered = useMemo(() => ({
    urgentImportant: todos.filter(t => t.priority === 'urgent-important' && !t.completed),
    notUrgentImportant: todos.filter(t => t.priority === 'not-urgent-important' && !t.completed),
    urgentNotImportant: todos.filter(t => t.priority === 'urgent-not-important' && !t.completed),
    notUrgentNotImportant: todos.filter(t => t.priority === 'not-urgent-not-important' && !t.completed),
  }), [todos])

  const openModal = (title: string, description: string, list: Todo[]) => {
    setModalTitle(title)
    setModalDesc(description)
    setModalTodos(list)
    setModalOpen(true)
  }

  return (
    <div className="space-y-6">
      <Card className="glass border-white/20 shadow-lg hover:shadow-xl transition-all duration-200">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-white">
            <Target className="w-6 h-6" />
            <span>Eisenhower Matrix</span>
          </CardTitle>
        </CardHeader>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-96">
        {/* Urgent & Important */}
        <MatrixQuadrant
          title="Urgent & Important"
          description="Do First - Crises, deadlines, important meetings"
          icon={<AlertCircle className="w-4 h-4 text-red-400" />}
          count={filtered.urgentImportant.length}
          onOpen={() => openModal('Urgent & Important', 'Tasks to do first', filtered.urgentImportant)}
          className="border-red-400/50 bg-red-500/20 hover:shadow-md transition-all duration-200 backdrop-blur-sm"
        />

        {/* Not Urgent & Important */}
        <MatrixQuadrant
          title="Not Urgent & Important"
          description="Schedule - Planning, relationship building, prevention"
          icon={<Target className="w-4 h-4 text-yellow-400" />}
          count={filtered.notUrgentImportant.length}
          onOpen={() => openModal('Not Urgent & Important', 'Schedule these tasks', filtered.notUrgentImportant)}
          className="border-yellow-400/50 bg-yellow-500/20 hover:shadow-md transition-all duration-200 backdrop-blur-sm"
        />

        {/* Urgent & Not Important */}
        <MatrixQuadrant
          title="Urgent & Not Important"
          description="Delegate - Interruptions, some calls, some mail"
          icon={<Clock className="w-4 h-4 text-orange-400" />}
          count={filtered.urgentNotImportant.length}
          onOpen={() => openModal('Urgent & Not Important', 'Consider delegating', filtered.urgentNotImportant)}
          className="border-orange-400/50 bg-orange-500/20 hover:shadow-md transition-all duration-200 backdrop-blur-sm"
        />

        {/* Not Urgent & Not Important */}
        <MatrixQuadrant
          title="Not Urgent & Not Important"
          description="Eliminate - Time wasters, pleasant activities"
          icon={<CheckCircle className="w-4 h-4 text-green-400" />}
          count={filtered.notUrgentNotImportant.length}
          onOpen={() => openModal('Not Urgent & Not Important', 'Eliminate if possible', filtered.notUrgentNotImportant)}
          className="border-green-400/50 bg-green-500/20 hover:shadow-md transition-all duration-200 backdrop-blur-sm"
        />
      </div>

      {/* Matrix Legend */}
      <Card className="glass border-white/20 shadow-lg hover:shadow-xl transition-all duration-200">
        <CardContent className="p-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div className="space-y-2">
              <div className="w-4 h-4 bg-red-500 rounded mx-auto"></div>
              <p className="text-xs text-white/80">Do First</p>
            </div>
            <div className="space-y-2">
              <div className="w-4 h-4 bg-yellow-500 rounded mx-auto"></div>
              <p className="text-xs text-white/80">Schedule</p>
            </div>
            <div className="space-y-2">
              <div className="w-4 h-4 bg-orange-500 rounded mx-auto"></div>
              <p className="text-xs text-white/80">Delegate</p>
            </div>
            <div className="space-y-2">
              <div className="w-4 h-4 bg-green-500 rounded mx-auto"></div>
              <p className="text-xs text-white/80">Eliminate</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <CreateTaskModal isOpen={!!editTodo} onClose={() => { setEditTodo(null); setModalOpen(false) }} initialTodo={editTodo} />
      <TasksModal
        isOpen={modalOpen}
        title={modalTitle}
        description={modalDesc}
        todos={modalTodos}
        onClose={() => setModalOpen(false)}
        onEditRequest={(todo) => { setEditTodo(todo); setModalOpen(false) }}
        onDelete={deleteTodo}
        onToggle={toggleTodo}
      />
    </div>
  )
}
