import React, { useState, useRef, useEffect } from 'react'
import { Send, Bot, User, Plus, Loader2 } from 'lucide-react'
import { Button } from './ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { aiService } from '../lib/ai-service'
import { useTodoStore } from '../store/todo-store'
import type { ChatMessage, Todo } from '../types'
import { cn } from '../lib/utils'

export function AIAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      content: "Hi! I'm your AI productivity assistant. Tell me what you need to do today, and I'll help you organize your tasks!",
      role: 'assistant',
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const { addTodo, todos } = useTodoStore()

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      content: input.trim(),
      role: 'user',
      timestamp: new Date()
    }

    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      // Extract todos from the message
      const { todos: extractedTodos, questions, recommendations } = await aiService.extractTodosFromText(
        input.trim(),
        todos
      )

      // Add extracted todos to store
      extractedTodos.forEach(todoData => {
        addTodo({
          ...todoData,
          dueDate: todoData.dueDate ? new Date(todoData.dueDate) : undefined,
          aiGenerated: true
        })
      })

      // Create assistant response
      let response = ''
      if (extractedTodos.length > 0) {
        response += `I've created ${extractedTodos.length} task(s) for you:\n\n`
        extractedTodos.forEach(todo => {
          response += `• ${todo.title} (${todo.priority})\n`
        })
        response += '\n'
      }

      if (questions.length > 0) {
        response += 'I have some questions to help you better:\n'
        questions.forEach(q => {
          response += `• ${q}\n`
        })
        response += '\n'
      }

      if (recommendations.length > 0) {
        response += 'Here are my recommendations:\n'
        recommendations.forEach(r => {
          response += `• ${r}\n`
        })
      }

      if (extractedTodos.length === 0 && questions.length === 0 && recommendations.length === 0) {
        response = "I understand! How else can I help you with your productivity today?"
      }

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: response,
        role: 'assistant',
        timestamp: new Date(),
        todos: extractedTodos as Todo[]
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('Error processing message:', error)
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        content: "Sorry, I encountered an error. Please try again.",
        role: 'assistant',
        timestamp: new Date()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <Card className="glass border-white/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-white">
            <Bot className="w-6 h-6" />
            <span>AI Assistant</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Chat Messages */}
          <div className="h-96 overflow-y-auto space-y-4 mb-4 pr-2">
            {messages.map((message) => (
              <div
                key={message.id}
                className={cn(
                  "flex space-x-3",
                  message.role === 'user' ? 'justify-end' : 'justify-start'
                )}
              >
                <div
                  className={cn(
                    "flex space-x-3 max-w-[80%]",
                    message.role === 'user' ? 'flex-row-reverse space-x-reverse' : ''
                  )}
                >
                  <div
                    className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-secondary-foreground'
                    )}
                  >
                    {message.role === 'user' ? (
                      <User className="w-4 h-4" />
                    ) : (
                      <Bot className="w-4 h-4" />
                    )}
                  </div>
                  <div
                    className={cn(
                      "rounded-lg px-4 py-2",
                      message.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-secondary text-secondary-foreground'
                    )}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>
                    {message.todos && message.todos.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {message.todos.map((todo, index) => (
                          <div
                            key={index}
                            className="text-xs bg-white/20 rounded px-2 py-1"
                          >
                            ✓ {todo.title}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex space-x-3">
                  <div className="w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center">
                    <Bot className="w-4 h-4" />
                  </div>
                  <div className="bg-secondary text-secondary-foreground rounded-lg px-4 py-2">
                    <div className="flex items-center space-x-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Thinking...</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="flex space-x-2">
            <div className="flex-1 relative">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyPress={handleKeyPress}
                placeholder="Tell me what you need to do today... (e.g., 'I have a math exam tomorrow, need to study for 3 hours, and finish my essay by Friday')"
                className="w-full px-4 py-3 pr-12 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 resize-none"
                rows={3}
                disabled={isLoading}
              />
            </div>
            <Button
              onClick={handleSendMessage}
              disabled={!input.trim() || isLoading}
              className="px-6 py-3 bg-white text-primary hover:bg-white/90"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
            </Button>
          </div>

          {/* Quick Actions */}
          <div className="mt-4 flex flex-wrap gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-white border-white/30 hover:bg-white/20"
              onClick={() => setInput("I need to study for my upcoming exams and complete my assignments")}
            >
              <Plus className="w-3 h-3 mr-1" />
              Study Tasks
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-white border-white/30 hover:bg-white/20"
              onClick={() => setInput("I have a group project due next week and need to prepare for presentations")}
            >
              <Plus className="w-3 h-3 mr-1" />
              Project Tasks
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="text-white border-white/30 hover:bg-white/20"
              onClick={() => setInput("I need to organize my daily routine and plan my week")}
            >
              <Plus className="w-3 h-3 mr-1" />
              Daily Planning
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
