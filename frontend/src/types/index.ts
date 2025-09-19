export interface Todo {
  id: string
  title: string
  description?: string
  priority: 'urgent-important' | 'not-urgent-important' | 'urgent-not-important' | 'not-urgent-not-important'
  dueDate?: Date
  completed: boolean
  completedAt?: Date
  createdAt: Date
  updatedAt: Date
  estimatedDuration?: number // in minutes
  tags?: string[]
  aiGenerated?: boolean
}

export interface FocusSession {
  id: string
  type: 'pomodoro' | '52-17' | 'custom'
  duration: number // in minutes
  breakDuration: number // in minutes
  completed: boolean
  startTime: Date
  endTime?: Date
  todoId?: string
}

export interface AIRecommendation {
  id: string
  todoId: string
  suggestion: string
  reasoning: string
  priority: number
  createdAt: Date
}

export interface UserPreferences {
  theme: 'light' | 'dark' | 'auto'
  defaultFocusDuration: number
  defaultBreakDuration: number
  notifications: boolean
  soundEnabled: boolean
  aiAssistantEnabled: boolean
}

export interface ChatMessage {
  id: string
  content: string
  role: 'user' | 'assistant'
  timestamp: Date
  todos?: Todo[]
}
