import { useState, useMemo } from 'react'
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Plus, Trash2, Check } from 'lucide-react'
import { Button } from './ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { useTodoStore } from '../store/todo-store'
import type { Todo } from '../types'
import { getPriorityColor, getPriorityLabel, cn } from '../lib/utils'
import { PriorityMatrix } from './PriorityMatrix'
import { CreateTaskModal } from './CreateTaskModal'
import { DndContext, DragOverlay } from '@dnd-kit/core'
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'

interface TodoItemProps {
  todo: Todo
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onViewDetails?: (todo: Todo) => void
  showDetails?: boolean
}

interface TaskDetailModalProps {
  todo: Todo | null
  isOpen: boolean
  onClose: () => void
  onUpdate: (id: string, updates: Partial<Todo>) => void
  onDelete: (id: string) => void
  onComplete: (id: string) => void
}

function TodoItem({ todo, onToggle, onDelete }: TodoItemProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: todo.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={cn(
        "group p-3 rounded-lg border cursor-move transition-all duration-200 hover:shadow-md",
        isDragging ? "opacity-50" : "opacity-100",
        todo.completed ? "bg-green-500/20 border-green-400" : "bg-white/20 border-white/30",
        "hover:border-white/50 hover:bg-white/30"
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-1">
            <input
              type="checkbox"
              checked={todo.completed}
              onChange={() => onToggle(todo.id)}
              className="w-4 h-4 text-primary rounded focus:ring-primary"
            />
            <h4 className={cn(
              "text-sm font-medium truncate text-white",
              todo.completed && "line-through text-white/60"
            )}>
              {todo.title}
            </h4>
          </div>
          {todo.description && (
            <p className="text-xs text-white/80 mb-2 line-clamp-2">
              {todo.description}
            </p>
          )}
          <div className="flex items-center space-x-2">
            <span className={cn(
              "inline-flex items-center px-2 py-1 rounded-full text-xs font-medium",
              getPriorityColor(todo.priority),
              "text-white"
            )}>
              {getPriorityLabel(todo.priority)}
            </span>
            {todo.estimatedDuration && (
              <span className="text-xs text-white/70">
                {todo.estimatedDuration}min
              </span>
            )}
          </div>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onDelete(todo.id)}
          className="opacity-0 group-hover:opacity-100 transition-opacity"
        >
          ×
        </Button>
      </div>
    </div>
  )
}

function TaskDetailModal({ todo, isOpen, onClose, onUpdate, onDelete, onComplete }: TaskDetailModalProps) {
  if (!isOpen || !todo) return null

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-md glass border-white/20 shadow-2xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white">Task Details</CardTitle>
            <Button
              variant="outline"
              size="sm"
              onClick={onClose}
              className="text-white border-white/30 hover:bg-white/20"
            >
              ×
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="block text-white/80 text-sm font-medium mb-1">Title</label>
            <input
              type="text"
              value={todo.title}
              onChange={(e) => onUpdate(todo.id, { title: e.target.value })}
              className="w-full p-2 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-white/30"
            />
          </div>
          
          <div>
            <label className="block text-white/80 text-sm font-medium mb-1">Description</label>
            <textarea
              value={todo.description || ''}
              onChange={(e) => onUpdate(todo.id, { description: e.target.value })}
              className="w-full p-2 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-white/30 h-20 resize-none"
            />
          </div>
          
          <div>
            <label className="block text-white/80 text-sm font-medium mb-1">Priority</label>
            <select
              value={todo.priority}
              onChange={(e) => onUpdate(todo.id, { priority: e.target.value as Todo['priority'] })}
              className="w-full p-2 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-white/30"
            >
              <option value="urgent-important">Urgent & Important</option>
              <option value="not-urgent-important">Not Urgent & Important</option>
              <option value="urgent-not-important">Urgent & Not Important</option>
              <option value="not-urgent-not-important">Not Urgent & Not Important</option>
            </select>
          </div>
          
          <div>
            <label className="block text-white/80 text-sm font-medium mb-1">Due Date</label>
            <input
              type="datetime-local"
              value={todo.dueDate ? new Date(todo.dueDate).toISOString().slice(0, 16) : ''}
              onChange={(e) => onUpdate(todo.id, { dueDate: e.target.value ? new Date(e.target.value) : undefined })}
              className="w-full p-2 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-white/30"
            />
          </div>
          
          <div>
            <label className="block text-white/80 text-sm font-medium mb-1">Estimated Duration (minutes)</label>
            <input
              type="number"
              value={todo.estimatedDuration || ''}
              onChange={(e) => onUpdate(todo.id, { estimatedDuration: e.target.value ? parseInt(e.target.value) : undefined })}
              className="w-full p-2 rounded-lg bg-white/10 border border-white/20 text-white focus:outline-none focus:ring-2 focus:ring-white/30"
            />
          </div>
          
          <div className="flex space-x-2 pt-4">
            <Button
              onClick={() => onComplete(todo.id)}
              className="flex-1 bg-green-500 hover:bg-green-600 text-white"
            >
              <Check className="w-4 h-4 mr-2" />
              {todo.completed ? 'Mark Incomplete' : 'Mark Complete'}
            </Button>
            <Button
              onClick={() => onDelete(todo.id)}
              variant="outline"
              className="text-red-400 border-red-400 hover:bg-red-400 hover:text-white"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

interface CalendarDayProps {
  date: Date
  todos: Todo[]
  onToggle: (id: string) => void
  onDelete: (id: string) => void
  onViewDetails?: (todo: Todo) => void
  isToday: boolean
  isCurrentMonth: boolean
  displayMode?: 'full' | 'count' | 'eisenhower'
}

function CalendarDay({ 
  date, 
  todos, 
  onToggle, 
  onDelete, 
  onViewDetails,
  isToday, 
  isCurrentMonth,
  displayMode = 'full'
}: CalendarDayProps) {
  const getTaskCounts = () => {
    const counts = {
      urgentImportant: 0,
      notUrgentImportant: 0,
      urgentNotImportant: 0,
      notUrgentNotImportant: 0
    }
    
    todos.forEach(todo => {
      if (!todo.completed) {
        switch (todo.priority) {
          case 'urgent-important':
            counts.urgentImportant++
            break
          case 'not-urgent-important':
            counts.notUrgentImportant++
            break
          case 'urgent-not-important':
            counts.urgentNotImportant++
            break
          case 'not-urgent-not-important':
            counts.notUrgentNotImportant++
            break
        }
      }
    })
    
    return counts
  }

  const counts = getTaskCounts()
  const totalTasks = todos.filter(t => !t.completed).length

  return (
    <div 
      className={cn(
        "min-h-32 p-2 border border-white/20 bg-white/10 hover:bg-white/20 transition-all duration-200 cursor-pointer",
        !isCurrentMonth && "bg-white/5 text-white/50",
        isToday && "bg-white/20 border-white/40 shadow-md"
      )}
      onClick={() => onViewDetails && todos.length > 0 && onViewDetails(todos[0])}
    >
      <div className="flex items-center justify-between mb-2">
        <span className={cn(
          "text-sm font-medium text-white",
          isToday && "text-white font-bold"
        )}>
          {date.getDate()}
        </span>
        {isToday && (
          <div className="w-2 h-2 bg-white rounded-full" />
        )}
      </div>
      
      {displayMode === 'full' && (
        <div className="space-y-1">
          <SortableContext items={todos.map(t => t.id)} strategy={verticalListSortingStrategy}>
            {todos.map((todo) => (
              <TodoItem
                key={todo.id}
                todo={todo}
                onToggle={onToggle}
                onDelete={onDelete}
                onViewDetails={onViewDetails}
                showDetails={true}
              />
            ))}
          </SortableContext>
        </div>
      )}
      
      {displayMode === 'count' && totalTasks > 0 && (
        <div className="text-center">
          <div className="text-lg font-bold text-white">{totalTasks}</div>
          <div className="text-xs text-white/70">tasks</div>
        </div>
      )}
      
      {displayMode === 'eisenhower' && totalTasks > 0 && (
        <div className="space-y-1">
          {counts.urgentImportant > 0 && (
            <div className="text-xs text-red-400 font-medium">
              {counts.urgentImportant} Urgent & Important
            </div>
          )}
          {counts.notUrgentImportant > 0 && (
            <div className="text-xs text-blue-400 font-medium">
              {counts.notUrgentImportant} Not Urgent & Important
            </div>
          )}
          {counts.urgentNotImportant > 0 && (
            <div className="text-xs text-yellow-400 font-medium">
              {counts.urgentNotImportant} Urgent & Not Important
            </div>
          )}
          {counts.notUrgentNotImportant > 0 && (
            <div className="text-xs text-gray-400 font-medium">
              {counts.notUrgentNotImportant} Not Urgent & Not Important
            </div>
          )}
        </div>
      )}
    </div>
  )
}

type CalendarViewType = 'month' | 'week' | 'day'

export function CalendarView() {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [draggedTodo, setDraggedTodo] = useState<Todo | null>(null)
  const [viewType, setViewType] = useState<CalendarViewType>('month')
  const [isCreateTaskOpen, setIsCreateTaskOpen] = useState(false)
  const [editTodo, setEditTodo] = useState<Todo | null>(null)
  const [selectedTodo, setSelectedTodo] = useState<Todo | null>(null)
  const [isTaskDetailOpen, setIsTaskDetailOpen] = useState(false)
  const [rangeModal, setRangeModal] = useState<{ open: boolean; title: string; desc?: string; list: Todo[] }>({ open: false, title: '', desc: '', list: [] })
  const [completedTab, setCompletedTab] = useState<'completed' | 'uncompleted'>('completed')
  const { todos, toggleTodo, deleteTodo, updateTodo } = useTodoStore()

  const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
  const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
  const startDate = new Date(monthStart)
  startDate.setDate(startDate.getDate() - monthStart.getDay())
  
  const endDate = new Date(monthEnd)
  endDate.setDate(endDate.getDate() + (6 - monthEnd.getDay()))

  const calendarDays = useMemo(() => {
    const days = []
    const current = new Date(startDate)
    
    while (current <= endDate) {
      days.push(new Date(current))
      current.setDate(current.getDate() + 1)
    }
    
    return days
  }, [startDate, endDate])

  const getTodosForDate = (date: Date) => {
    return todos.filter(todo => {
      if (!todo.dueDate) return false
      const todoDate = new Date(todo.dueDate)
      return todoDate.toDateString() === date.toDateString()
    })
  }

  const getWeekDays = () => {
    const startOfWeek = new Date(currentDate)
    const day = startOfWeek.getDay()
    const diff = startOfWeek.getDate() - day
    startOfWeek.setDate(diff)
    
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(startOfWeek)
      date.setDate(startOfWeek.getDate() + i)
      return date
    })
  }

  const getTodosForHour = (hour: number) => {
    return todos.filter(todo => {
      if (!todo.dueDate) return false
      const todoDate = new Date(todo.dueDate)
      return todoDate.getHours() === hour && 
             todoDate.toDateString() === currentDate.toDateString()
    })
  }

  const handleDragStart = (event: DragStartEvent) => {
    const todo = todos.find(t => t.id === event.active.id)
    setDraggedTodo(todo || null)
  }

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event
    setDraggedTodo(null)

    if (!over) return

    const todoId = active.id as string
    const targetDate = over.id as string

    if (targetDate.startsWith('day-')) {
      const date = new Date(targetDate.replace('day-', ''))
      updateTodo(todoId, { dueDate: date })
    }
  }

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1)
      } else {
        newDate.setMonth(newDate.getMonth() + 1)
      }
      return newDate
    })
  }

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setDate(newDate.getDate() - 7)
      } else {
        newDate.setDate(newDate.getDate() + 7)
      }
      return newDate
    })
  }

  const navigateDay = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      if (direction === 'prev') {
        newDate.setDate(newDate.getDate() - 1)
      } else {
        newDate.setDate(newDate.getDate() + 1)
      }
      return newDate
    })
  }

  // navigateToDate unused; removed

  // handleViewDetails unused; removed

  const openRangeModal = (title: string, desc: string | undefined, list: Todo[]) => {
    setRangeModal({ open: true, title, desc, list })
  }

  const handleCompleteTask = (id: string) => {
    toggleTodo(id)
  }

  const getNavigationFunction = () => {
    switch (viewType) {
      case 'day':
        return navigateDay
      case 'week':
        return navigateWeek
      case 'month':
      default:
        return navigateMonth
    }
  }

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  return (
    <div className="space-y-6">
      {/* Create Task Modal */}
      <CreateTaskModal 
        isOpen={isCreateTaskOpen || !!editTodo} 
        onClose={() => { setIsCreateTaskOpen(false); setEditTodo(null); setRangeModal({ open: false, title: '', desc: '', list: [] }) }} 
        initialTodo={editTodo}
      />
      
      {/* Task Detail Modal */}
      <TaskDetailModal
        todo={selectedTodo}
        isOpen={isTaskDetailOpen}
        onClose={() => {
          setIsTaskDetailOpen(false)
          setSelectedTodo(null)
        }}
        onUpdate={updateTodo}
        onDelete={deleteTodo}
        onComplete={handleCompleteTask}
      />
      
      {/* Create Task Button */}
      <div className="mb-6">
        <Button
          onClick={() => setIsCreateTaskOpen(true)}
          className="w-full bg-gradient-to-r from-blue-500 to-blue-600 btn-hover hover:from-blue-600 hover:to-blue-700 text-white py-4 px-8 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform"
        >
          <Plus className="w-6 h-6 mr-3" />
          Create New Task
        </Button>
      </div>
      
      {/* Priority Matrix */}
      <PriorityMatrix />
      
      {/* Completed / Uncompleted Tabs */}
      <Card className="glass border-white/20 shadow-lg hover:shadow-xl transition-all duration-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-white flex items-center space-x-2">
              <Check className="w-5 h-5" />
              <span>Tasks Summary</span>
            </CardTitle>
            <div className="flex space-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCompletedTab('completed')}
                className={cn(
                  "capitalize border-white/30",
                  completedTab === 'completed' ? "bg-white text-primary" : "bg-transparent text-white hover:bg-white/20"
                )}
              >
                Completed Today
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setCompletedTab('uncompleted')}
                className={cn(
                  "capitalize border-white/30",
                  completedTab === 'uncompleted' ? "bg-white text-primary" : "bg-transparent text-white hover:bg-white/20"
                )}
              >
                Uncompleted All Time
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {completedTab === 'completed' ? (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {todos.filter(t => t.completed && t.completedAt && new Date(t.completedAt).toDateString() === new Date().toDateString()).length === 0 ? (
                <p className="text-white/70 text-sm">No tasks completed today.</p>
              ) : (
                todos
                  .filter(t => t.completed && t.completedAt && new Date(t.completedAt).toDateString() === new Date().toDateString())
                  .map(task => (
                    <div key={task.id} className="p-3 rounded-lg bg-green-500/20 border border-green-400/50 text-white">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium line-through">{task.title}</h4>
                          <p className="text-white/70 text-sm">Completed on {new Date(task.completedAt as any).toLocaleString()}</p>
                        </div>
                        <Button variant="outline" size="sm" onClick={() => toggleTodo(task.id)} className="bg-white text-primary">Undo</Button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {todos.filter(t => !t.completed).length === 0 ? (
                <p className="text-white/70 text-sm">All tasks are completed. 🎉</p>
              ) : (
                todos
                  .filter(t => !t.completed)
                  .map(task => (
                    <div key={task.id} className="p-3 rounded-lg bg-white/10 border border-white/20 text-white flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">{task.title}</h4>
                        {task.dueDate && <p className="text-white/70 text-sm">Due: {new Date(task.dueDate).toLocaleString()}</p>}
                      </div>
                      <div className="flex gap-2">
                        <Button className="bg-white text-primary" onClick={() => setEditTodo(task)}>Edit</Button>
                        <Button variant="outline" className="bg-white text-primary" onClick={() => toggleTodo(task.id)}>Mark Complete</Button>
                        <Button variant="outline" className="bg-white text-red-600 border-red-200" onClick={() => deleteTodo(task.id)}>Delete</Button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          )}
        </CardContent>
      </Card>
      
      {/* Calendar Header */}
      <Card className="glass border-white/20 shadow-lg hover:shadow-xl transition-all duration-200">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center space-x-2 text-white">
              <CalendarIcon className="w-6 h-6" />
              <span>Calendar View</span>
            </CardTitle>
            <div className="flex items-center space-x-4">
              {/* View Type Tabs */}
              <div className="flex space-x-2 mr-4">
                {(['month', 'week', 'day'] as const).map((view) => (
                  <Button
                    key={view}
                    variant={viewType === view ? "outline" : "outline"}
                    size="sm"
                    onClick={() => setViewType(view)}
                    className={cn(
                      "capitalize",
                      viewType === view
                        ? "bg-white text-primary border-white/30 hover:bg-white hover:text-primary"
                        : "bg-transparent text-white border-white/30 hover:bg-white/20 hover:text-white"
                    )}
                  >
                    {view}
                  </Button>
                ))}
              </div>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => getNavigationFunction()('prev')}
                className="text-white bg-transparent border-white/30 hover:bg-white/20 hover:text-white transition-all duration-200 shadow-sm"
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-xl font-semibold text-white">
                {viewType === 'day' 
                  ? currentDate.toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })
                  : viewType === 'week'
                  ? `Week of ${getWeekDays()[0].toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`
                  : `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`
                }
              </h2>
              {/* Range openers */}
              <div className="hidden md:flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-white text-primary"
                  onClick={() => {
                    if (viewType === 'month') {
                      const start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1)
                      const end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0)
                      const list = todos.filter(t => t.dueDate && new Date(t.dueDate) >= start && new Date(t.dueDate) <= end)
                      openRangeModal('Month Tasks', `${monthNames[currentDate.getMonth()]} ${currentDate.getFullYear()}`, list)
                    } else if (viewType === 'week') {
                      const days = getWeekDays()
                      const start = new Date(days[0])
                      const end = new Date(days[6])
                      end.setHours(23,59,59,999)
                      const list = todos.filter(t => t.dueDate && new Date(t.dueDate) >= start && new Date(t.dueDate) <= end)
                      openRangeModal('Week Tasks', `${days[0].toLocaleDateString()} - ${days[6].toLocaleDateString()}`, list)
                    } else {
                      const start = new Date(currentDate)
                      start.setHours(0,0,0,0)
                      const end = new Date(currentDate)
                      end.setHours(23,59,59,999)
                      const list = todos.filter(t => t.dueDate && new Date(t.dueDate) >= start && new Date(t.dueDate) <= end)
                      openRangeModal('Day Tasks', currentDate.toDateString(), list)
                    }
                  }}
                >
                  View {viewType} tasks
                </Button>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => getNavigationFunction()('next')}
                className="text-white bg-transparent border-white/30 hover:bg-white/20 hover:text-white transition-all duration-200 shadow-sm"
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Calendar Grid */}
      <Card className="glass border-white/20 shadow-lg hover:shadow-xl transition-all duration-200">
        <CardContent className="p-0">
          <DndContext onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
            {viewType === 'month' && (
              <div className="grid grid-cols-7 gap-px bg-white/20">
                {/* Day Headers */}
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="bg-white/10 p-3 text-center font-medium text-white">
                    {day}
                  </div>
                ))}
                
                {/* Calendar Days */}
                {calendarDays.map((date) => {
                  const dayTodos = getTodosForDate(date)
                  const isToday = date.toDateString() === new Date().toDateString()
                  const isCurrentMonth = date.getMonth() === currentDate.getMonth()
                  
                  return (
                    <div
                      key={date.toISOString()}
                      id={`day-${date.toISOString().split('T')[0]}`}
                      className="min-h-32"
                    >
                      <CalendarDay
                        date={date}
                        todos={dayTodos}
                        onToggle={toggleTodo}
                        onDelete={deleteTodo}
                        onViewDetails={() => openRangeModal('Day Tasks', date.toDateString(), dayTodos)}
                        isToday={isToday}
                        isCurrentMonth={isCurrentMonth}
                        displayMode="eisenhower"
                      />
                    </div>
                  )
                })}
              </div>
            )}

            {viewType === 'week' && (
              <div className="grid grid-cols-7 gap-px bg-white/20">
                {/* Day Headers */}
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                  <div key={day} className="bg-white/10 p-3 text-center font-medium text-white">
                    {day}
                  </div>
                ))}
                
                {/* Week Days */}
                {getWeekDays().map((date) => {
                  const dayTodos = getTodosForDate(date)
                  const isToday = date.toDateString() === new Date().toDateString()
                  
                  return (
                    <div
                      key={date.toISOString()}
                      id={`day-${date.toISOString().split('T')[0]}`}
                      className="min-h-48"
                    >
                      <CalendarDay
                        date={date}
                        todos={dayTodos}
                        onToggle={toggleTodo}
                        onDelete={deleteTodo}
                        onViewDetails={() => openRangeModal('Day Tasks', date.toDateString(), dayTodos)}
                        isToday={isToday}
                        isCurrentMonth={true}
                        displayMode="count"
                      />
                    </div>
                  )
                })}
              </div>
            )}

            {viewType === 'day' && (
              <div className="bg-white/20">
                {/* Day Header */}
                <div className="bg-white/10 p-4 text-center font-medium text-white border-b border-white/20">
                  {currentDate.toLocaleDateString('en-US', { 
                    weekday: 'long', 
                    year: 'numeric', 
                    month: 'long', 
                    day: 'numeric' 
                  })}
                </div>
                
                {/* Day View with Hour Slots */}
                <div className="grid grid-cols-12 gap-px">
                  {/* Hour Labels */}
                  <div className="col-span-2 bg-white/10 p-2 text-center text-white font-medium">
                    Time
                  </div>
                  <div className="col-span-10 bg-white/10 p-2 text-center text-white font-medium">
                    Tasks
                  </div>
                  
                  {/* Hour Slots */}
                  {Array.from({ length: 24 }, (_, i) => {
                    const hour = i
                    const hourTodos = getTodosForHour(hour)
                    const isCurrentHour = new Date().getHours() === hour
                    
                    return (
                      <div key={hour} className="contents">
                        <div className={cn(
                          "bg-white/5 p-2 text-center text-white/80 text-sm border-r border-white/10",
                          isCurrentHour && "bg-blue-500/20 border-blue-400/30"
                        )}>
                          {hour === 0 ? '12 AM' : hour < 12 ? `${hour} AM` : hour === 12 ? '12 PM' : `${hour - 12} PM`}
                        </div>
                        <div className={cn(
                          "bg-white/5 p-2 min-h-16 border-r border-white/10",
                          isCurrentHour && "bg-blue-500/20 border-blue-400/30"
                        )}>
                          <SortableContext items={hourTodos.map(t => t.id)} strategy={verticalListSortingStrategy}>
                            <div className={cn(
                              "grid gap-2",
                              hourTodos.length === 1 ? "grid-cols-1" : hourTodos.length === 2 ? "grid-cols-2" : "grid-cols-3"
                            )}>
                              {hourTodos.map(todo => (
                                <div key={todo.id} className="min-h-16">
                                  <TodoItem
                                    todo={todo}
                                    onToggle={toggleTodo}
                                    onDelete={deleteTodo}
                                  />
                                </div>
                              ))}
                            </div>
                          </SortableContext>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
            
            <DragOverlay>
              {draggedTodo ? (
                <div className="opacity-50">
                  <TodoItem
                    todo={draggedTodo}
                    onToggle={() => {}}
                    onDelete={() => {}}
                  />
                </div>
              ) : null}
            </DragOverlay>
          </DndContext>
        </CardContent>
      </Card>

      {/* Range Tasks Modal for month/week/day click */}
      {rangeModal.open && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-3xl glass border-white/30 shadow-2xl">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-white">{rangeModal.title}</CardTitle>
                {rangeModal.desc && <p className="text-white/70 text-sm mt-1">{rangeModal.desc}</p>}
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRangeModal({ open: false, title: '', desc: '', list: [] })}
                className="text-white border-white/30 hover:bg-white/20 hover:text-white"
              >
                Close
              </Button>
            </CardHeader>
            <CardContent>
              {rangeModal.list.length === 0 ? (
                <p className="text-white/70 text-center py-10">No tasks</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {rangeModal.list.map(t => (
                    <div key={t.id} className="p-3 rounded-lg border border-white/20 bg-white/10 text-white flex items-center justify-between">
                      <div>
                        <div className="font-medium">{t.title}</div>
                        {t.dueDate && <div className="text-xs text-white/70">Due: {new Date(t.dueDate).toLocaleString()}</div>}
                      </div>
                      <div className="flex gap-2">
                        <Button className="bg-white text-primary" onClick={() => setEditTodo(t)}>Edit</Button>
                        <Button variant="outline" className="bg-white text-red-600 border-red-200" onClick={() => deleteTodo(t.id)}>Delete</Button>
                        <Button variant="outline" className="bg-white text-primary" onClick={() => toggleTodo(t.id)}>
                          {t.completed ? 'Mark Incomplete' : 'Mark Complete'}
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="glass border-white/20 shadow-lg hover:shadow-xl transition-all duration-200">
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">
                {todos.filter(t => !t.completed).length}
              </div>
              <div className="text-white/80 text-sm">Pending Tasks</div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass border-white/20 shadow-lg hover:shadow-xl transition-all duration-200">
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">
                {todos.filter(t => t.completed).length}
              </div>
              <div className="text-white/80 text-sm">Completed</div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass border-white/20 shadow-lg hover:shadow-xl transition-all duration-200">
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">
                {todos.filter(t => t.priority === 'urgent-important').length}
              </div>
              <div className="text-white/80 text-sm">Urgent & Important</div>
            </div>
          </CardContent>
        </Card>
        <Card className="glass border-white/20 shadow-lg hover:shadow-xl transition-all duration-200">
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-white">
                {todos.filter(t => t.aiGenerated).length}
              </div>
              <div className="text-white/80 text-sm">AI Generated</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
