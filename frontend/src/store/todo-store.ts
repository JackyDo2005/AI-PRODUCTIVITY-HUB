import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { apiService } from '../lib/api'
import type { Todo, FocusSession, UserPreferences } from '../types'

interface TodoStore {
  todos: Todo[]
  focusSessions: FocusSession[]
  preferences: UserPreferences
  addTodo: (todo: Omit<Todo, 'id' | 'createdAt' | 'updatedAt' | 'completed'>) => void
  updateTodo: (id: string, updates: Partial<Todo>) => void
  deleteTodo: (id: string) => void
  toggleTodo: (id: string) => void
  addFocusSession: (session: Omit<FocusSession, 'id' | 'startTime'>) => void
  updatePreferences: (prefs: Partial<UserPreferences>) => void
  getTodosByDate: (date: Date) => Todo[]
  getTodosByPriority: (priority: Todo['priority']) => Todo[]
  syncAllData: (todos: Todo[], sessions: FocusSession[], prefs: UserPreferences) => void
}

export const useTodoStore = create<TodoStore>()(
  persist(
    (set, get) => ({
      todos: [],
      focusSessions: [],
      preferences: {
        theme: 'auto',
        defaultFocusDuration: 25,
        defaultBreakDuration: 5,
        notifications: true,
        soundEnabled: true,
        aiAssistantEnabled: true,
      },

      addTodo: async (todoData) => {
        try {
          const response = await apiService.createTodo(todoData)
          if (response.success) {
            set((state) => ({ todos: [...state.todos, response.todo] }))
          }
        } catch (error) {
          console.error('Failed to create todo:', error)
        }
      },

      updateTodo: async (id, updates) => {
        try {
          const response = await apiService.updateTodo(id, updates)
          if (response.success) {
            set((state) => ({
              todos: state.todos.map((todo) =>
                todo.id === id ? response.todo : todo
              ),
            }))
          }
        } catch (error) {
          console.error('Failed to update todo:', error)
        }
      },

      deleteTodo: async (id) => {
        try {
          const response = await apiService.deleteTodo(id)
          if (response.success) {
            set((state) => ({
              todos: state.todos.filter((todo) => todo.id !== id),
            }))
          }
        } catch (error) {
          console.error('Failed to delete todo:', error)
        }
      },

      toggleTodo: async (id) => {
        // Capture pre-optimistic state
        const prev = get().todos.find(t => t.id === id)
        const willComplete = prev ? !prev.completed : true

        // Optimistic update
        set((state) => ({
          todos: state.todos.map((todo) => {
            if (todo.id !== id) return todo
            const now = new Date()
            return willComplete
              ? { ...todo, completed: true, completedAt: now, updatedAt: now }
              : { ...todo, completed: false, completedAt: undefined, updatedAt: now }
          }),
        }))
        try {
          await apiService.updateTodo(id, {
            completed: willComplete,
            completedAt: willComplete ? new Date() : undefined
          })
        } catch (e) {
          console.error('Toggle failed, reloading from server')
          const response = await apiService.getTodos()
          set(() => ({ todos: (response as any).todos }))
        }
      },

      addFocusSession: async (sessionData) => {
        try {
          const response = await apiService.createFocusSession(sessionData)
          if (response.success) {
            set((state) => ({ focusSessions: [...state.focusSessions, response.session] }))
          }
        } catch (error) {
          console.error('Failed to create focus session:', error)
        }
      },

      updatePreferences: (prefs) => {
        set((state) => ({
          preferences: { ...state.preferences, ...prefs },
        }))
      },

      getTodosByDate: (date) => {
        const targetDate = new Date(date)
        targetDate.setHours(0, 0, 0, 0)
        const nextDay = new Date(targetDate)
        nextDay.setDate(nextDay.getDate() + 1)

        return get().todos.filter((todo) => {
          if (!todo.dueDate) return false
          const todoDate = new Date(todo.dueDate)
          return todoDate >= targetDate && todoDate < nextDay
        })
      },

      getTodosByPriority: (priority) => {
        return get().todos.filter((todo) => todo.priority === priority)
      },

      syncAllData: (todos, sessions, prefs) => {
        set(() => ({
          todos,
          focusSessions: sessions,
          preferences: prefs,
        }))
      },
    }),
    {
      name: 'todo-storage',
    }
  )
)
