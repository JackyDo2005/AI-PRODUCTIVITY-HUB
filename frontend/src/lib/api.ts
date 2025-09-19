import type { Todo, FocusSession } from '../types'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

class ApiService {
  private getAuthHeaders() {
    const token = localStorage.getItem('auth_token')
    return {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` })
    }
  }

  private async request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const url = `${API_URL}${endpoint}`
    const config: RequestInit = {
      headers: this.getAuthHeaders(),
      ...options
    }

    try {
      const response = await fetch(url, config)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'API request failed')
      }

      return data
    } catch (error) {
      console.error('API request error:', error)
      throw error
    }
  }

  // Auth endpoints
  async register(email: string, password: string, name: string) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name })
    })
  }

  async login(email: string, password: string) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    })
  }

  // Todo endpoints
  async getTodos(): Promise<{ success: boolean; todos: Todo[] }> {
    return this.request('/todos')
  }

  async createTodo(todo: Omit<Todo, 'id' | 'createdAt' | 'updatedAt' | 'completed'>): Promise<{ success: boolean; todo: Todo }> {
    return this.request('/todos', {
      method: 'POST',
      body: JSON.stringify(todo)
    })
  }

  async updateTodo(id: string, updates: Partial<Todo>): Promise<{ success: boolean; todo: Todo }> {
    return this.request(`/todos/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    })
  }

  async deleteTodo(id: string): Promise<{ success: boolean; message: string }> {
    return this.request(`/todos/${id}`, {
      method: 'DELETE'
    })
  }

  // Focus session endpoints
  async getFocusSessions(): Promise<{ success: boolean; sessions: FocusSession[] }> {
    return this.request('/focus')
  }

  async createFocusSession(session: Omit<FocusSession, 'id' | 'startTime'>): Promise<{ success: boolean; session: FocusSession }> {
    return this.request('/focus', {
      method: 'POST',
      body: JSON.stringify(session)
    })
  }

  async updateFocusSession(id: string, updates: Partial<FocusSession>): Promise<{ success: boolean; session: FocusSession }> {
    return this.request(`/focus/${id}`, {
      method: 'PUT',
      body: JSON.stringify(updates)
    })
  }

  // AI endpoints
  async extractTodos(text: string, existingTodos: any[] = []) {
    return this.request<{ success: boolean; todos: any[]; questions: string[]; recommendations: string[] }>(
      '/ai/extract-todos',
      {
        method: 'POST',
        body: JSON.stringify({ text, existingTodos })
      }
    )
  }

  async getRecommendations(todos: any[]) {
    return this.request<{ success: boolean; recommendations: string[] }>(
      '/ai/recommendations',
      {
        method: 'POST',
        body: JSON.stringify({ todos })
      }
    )
  }

  async chatWithAI(message: string, chatHistory: any[] = []) {
    return this.request<{ success: boolean; response: string }>(
      '/ai/chat',
      {
        method: 'POST',
        body: JSON.stringify({ message, chatHistory })
      }
    )
  }
}

export const apiService = new ApiService()
