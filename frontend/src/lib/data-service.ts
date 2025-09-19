import { getCollection } from './mongodb'
import type { Todo, FocusSession, UserPreferences } from '../types'
import { ObjectId } from 'mongodb'

export class DataService {
  public userId: string

  constructor(userId: string) {
    this.userId = userId
  }

  // Todo operations
  async getTodos(): Promise<Todo[]> {
    try {
      const todos = await getCollection('todos')
      const userTodos = await todos.find({ userId: this.userId }).toArray()
      
      return userTodos.map(todo => ({
        id: todo._id.toString(),
        title: todo.title,
        description: todo.description,
        priority: todo.priority,
        dueDate: todo.dueDate ? new Date(todo.dueDate) : undefined,
        completed: todo.completed,
        createdAt: new Date(todo.createdAt),
        updatedAt: new Date(todo.updatedAt),
        estimatedDuration: todo.estimatedDuration,
        tags: todo.tags,
        aiGenerated: todo.aiGenerated
      }))
    } catch (error) {
      console.error('Get todos error:', error)
      return []
    }
  }

  async saveTodo(todo: Todo): Promise<boolean> {
    try {
      const todos = await getCollection('todos')
      const todoData = {
        ...todo,
        userId: this.userId,
        dueDate: todo.dueDate?.toISOString(),
        createdAt: todo.createdAt.toISOString(),
        updatedAt: todo.updatedAt.toISOString()
      }

      if (todo.id) {
        await todos.updateOne(
          { _id: new ObjectId(todo.id), userId: this.userId },
          { $set: todoData },
          { upsert: true }
        )
      } else {
        await todos.insertOne(todoData)
      }
      
      return true
    } catch (error) {
      console.error('Save todo error:', error)
      return false
    }
  }

  async deleteTodo(todoId: string): Promise<boolean> {
    try {
      const todos = await getCollection('todos')
      await todos.deleteOne({ _id: new ObjectId(todoId), userId: this.userId })
      return true
    } catch (error) {
      console.error('Delete todo error:', error)
      return false
    }
  }

  // Focus sessions
  async getFocusSessions(): Promise<FocusSession[]> {
    try {
      const sessions = await getCollection('focus_sessions')
      const userSessions = await sessions.find({ userId: this.userId }).toArray()
      
      return userSessions.map(session => ({
        id: session._id.toString(),
        type: session.type,
        duration: session.duration,
        breakDuration: session.breakDuration,
        completed: session.completed,
        startTime: new Date(session.startTime),
        endTime: session.endTime ? new Date(session.endTime) : undefined,
        todoId: session.todoId
      }))
    } catch (error) {
      console.error('Get focus sessions error:', error)
      return []
    }
  }

  async saveFocusSession(session: FocusSession): Promise<boolean> {
    try {
      const sessions = await getCollection('focus_sessions')
      const sessionData = {
        ...session,
        userId: this.userId,
        startTime: session.startTime.toISOString(),
        endTime: session.endTime?.toISOString()
      }

      if (session.id) {
        await sessions.updateOne(
          { _id: new ObjectId(session.id), userId: this.userId },
          { $set: sessionData },
          { upsert: true }
        )
      } else {
        await sessions.insertOne(sessionData)
      }
      
      return true
    } catch (error) {
      console.error('Save focus session error:', error)
      return false
    }
  }

  // User preferences
  async getPreferences(): Promise<UserPreferences | null> {
    try {
      const preferences = await getCollection('user_preferences')
      const userPrefs = await preferences.findOne({ userId: this.userId })
      
      if (!userPrefs) return null
      
      return userPrefs.preferences
    } catch (error) {
      console.error('Get preferences error:', error)
      return null
    }
  }

  async savePreferences(prefs: UserPreferences): Promise<boolean> {
    try {
      const preferences = await getCollection('user_preferences')
      await preferences.updateOne(
        { userId: this.userId },
        { $set: { preferences: prefs, updatedAt: new Date().toISOString() } },
        { upsert: true }
      )
      
      return true
    } catch (error) {
      console.error('Save preferences error:', error)
      return false
    }
  }

  // Sync all data
  async syncAllData(todos: Todo[], sessions: FocusSession[], prefs: UserPreferences): Promise<boolean> {
    try {
      // Save todos
      for (const todo of todos) {
        await this.saveTodo(todo)
      }
      
      // Save focus sessions
      for (const session of sessions) {
        await this.saveFocusSession(session)
      }
      
      // Save preferences
      await this.savePreferences(prefs)
      
      return true
    } catch (error) {
      console.error('Sync all data error:', error)
      return false
    }
  }
}

export const dataService = new DataService('')
