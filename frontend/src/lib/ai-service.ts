import { apiService } from './api'
import type { ChatMessage, Todo } from '../types'

export class AIService {
  async extractTodosFromText(text: string, existingTodos: Todo[] = []): Promise<{
    todos: Omit<Todo, 'id' | 'createdAt' | 'updatedAt' | 'completed'>[]
    questions: string[]
    recommendations: string[]
  }> {
    try {
      const response = await apiService.extractTodos(text, existingTodos)
      return {
        todos: (response as any).todos || [],
        questions: (response as any).questions || [],
        recommendations: (response as any).recommendations || []
      }
    } catch (error) {
      console.error('AI service error:', error)
      return {
        todos: [],
        questions: ['Sorry, I encountered an error processing your request. Please try again.'],
        recommendations: []
      }
    }
  }

  async getTaskRecommendations(todos: Todo[]): Promise<string[]> {
    try {
      const response = await apiService.getRecommendations(todos)
      return (response as any).recommendations || []
    } catch (error) {
      console.error('AI recommendation error:', error)
      return ['Focus on urgent and important tasks first', 'Take breaks between complex tasks']
    }
  }

  async chatWithAssistant(message: string, chatHistory: ChatMessage[]): Promise<ChatMessage> {
    try {
      const response = await apiService.chatWithAI(message, chatHistory)
      
      return {
        id: Date.now().toString(),
        content: (response as any).response,
        role: 'assistant',
        timestamp: new Date()
      }
    } catch (error) {
      console.error('AI chat error:', error)
      return {
        id: Date.now().toString(),
        content: 'Sorry, I encountered an error. Please try again.',
        role: 'assistant',
        timestamp: new Date()
      }
    }
  }
}

export const aiService = new AIService()