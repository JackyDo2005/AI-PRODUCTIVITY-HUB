import express from 'express'
import { GoogleGenerativeAI } from '@google/generative-ai'
import { getCollection } from '../lib/mongodb.js'
import { verifyToken } from './auth.js'

const router = express.Router()

function getModel() {
  const apiKey = process.env.GEMINI_API_KEY
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not set')
  }
  const genAI = new GoogleGenerativeAI(apiKey)
  const modelName = process.env.GEMINI_MODEL || 'gemini-2.0-flash'
  return genAI.getGenerativeModel({ model: modelName })
}

// Extract todos from text
router.post('/extract-todos', verifyToken, async (req, res) => {
  try {
    const { text, existingTodos } = req.body
    
    if (!text) {
      return res.status(400).json({
        success: false,
        message: 'Text is required'
      })
    }
    
    const prompt = `
You are an AI assistant that helps students manage their tasks. Extract todo items from the following text and provide recommendations.

User input: "${text}"

Existing todos for context:
${existingTodos ? existingTodos.map(todo => `- ${todo.title} (${todo.priority})`).join('\n') : 'None'}

Please extract todo items and return them in this JSON format:
{
  "todos": [
    {
      "title": "Task title",
      "description": "Optional description",
      "priority": "urgent-important" | "not-urgent-important" | "urgent-not-important" | "not-urgent-not-important",
      "dueDate": "YYYY-MM-DD" (optional),
      "estimatedDuration": number in minutes (optional),
      "tags": ["tag1", "tag2"] (optional)
    }
  ],
  "questions": ["Any clarifying questions about missing information"],
  "recommendations": ["Suggestions for task prioritization and scheduling"]
}

Consider the Eisenhower Matrix for priority classification:
- urgent-important: Do first (crises, deadlines, important meetings)
- not-urgent-important: Schedule (planning, relationship building, prevention)
- urgent-not-important: Delegate (interruptions, some calls, some mail)
- not-urgent-not-important: Eliminate (time wasters, pleasant activities)

Be helpful and ask for clarification if needed. Focus on student life context.
`

    const model = getModel()
    const result = await model.generateContent(prompt)
    const response = await result.response
    const responseText = response.text()
    
    // Extract JSON from the response
    const jsonMatch = responseText.match(/\{[\s\S]*\}/)
    if (!jsonMatch) {
      throw new Error('No valid JSON found in AI response')
    }
    
    const extractedData = JSON.parse(jsonMatch[0])
    
    res.json({
      success: true,
      ...extractedData
    })
  } catch (error) {
    console.error('AI extract todos error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to extract todos from text',
      error: process.env.NODE_ENV === 'development' ? error.message : 'AI service error'
    })
  }
})

// Get task recommendations
router.post('/recommendations', verifyToken, async (req, res) => {
  try {
    const { todos } = req.body
    
    if (!todos || !Array.isArray(todos)) {
      return res.status(400).json({
        success: false,
        message: 'Todos array is required'
      })
    }
    
    const prompt = `
Based on these todos, provide 3-5 smart recommendations for prioritization and scheduling:

${todos.map(todo => 
  `- ${todo.title} (${todo.priority}) - Due: ${todo.dueDate ? new Date(todo.dueDate).toLocaleDateString() : 'No due date'}`
).join('\n')}

Consider:
- Time of day and energy levels
- Task dependencies
- Deadline proximity
- Task complexity
- Student schedule patterns

Provide practical, actionable advice.
`

    const model = getModel()
    const result = await model.generateContent(prompt)
    const response = await result.response
    const responseText = response.text()
    
    const recommendations = responseText.split('\n').filter(line => line.trim().length > 0).slice(0, 5)
    
    res.json({
      success: true,
      recommendations
    })
  } catch (error) {
    console.error('AI recommendations error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to get recommendations',
      error: process.env.NODE_ENV === 'development' ? error.message : 'AI service error'
    })
  }
})

// Chat with AI assistant
router.post('/chat', verifyToken, async (req, res) => {
  try {
    const { message, chatHistory } = req.body
    
    if (!message) {
      return res.status(400).json({
        success: false,
        message: 'Message is required'
      })
    }
    
    const prompt = `
You are a helpful AI assistant for student productivity. Help the user with their tasks and time management.

Previous conversation:
${chatHistory ? chatHistory.map(msg => `${msg.role}: ${msg.content}`).join('\n') : 'None'}

Current user message: ${message}

Respond naturally and helpfully. If they mention tasks, offer to help extract or organize them.
`

    const model = getModel()
    const result = await model.generateContent(prompt)
    const response = await result.response
    const responseText = response.text()
    
    res.json({
      success: true,
      response: responseText
    })
  } catch (error) {
    console.error('AI chat error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to process chat message',
      error: process.env.NODE_ENV === 'development' ? error.message : 'AI service error'
    })
  }
})

export default router
