import express from 'express'
import { getCollection } from '../lib/mongodb.js'
import { ObjectId } from 'mongodb'
import { verifyToken } from './auth.js'

const router = express.Router()

// Get all todos for user
router.get('/', verifyToken, async (req, res) => {
  try {
    const todos = await getCollection('todos')
    const userTodos = await todos.find({ userId: req.userId }).toArray()
    
    const formattedTodos = userTodos.map(todo => ({
      id: todo._id.toString(),
      title: todo.title,
      description: todo.description,
      priority: todo.priority,
      dueDate: todo.dueDate ? new Date(todo.dueDate) : undefined,
      completed: todo.completed,
      completedAt: todo.completedAt ? new Date(todo.completedAt) : undefined,
      createdAt: new Date(todo.createdAt),
      updatedAt: new Date(todo.updatedAt),
      estimatedDuration: todo.estimatedDuration,
      tags: todo.tags,
      aiGenerated: todo.aiGenerated
    }))
    
    res.json({
      success: true,
      todos: formattedTodos
    })
  } catch (error) {
    console.error('Get todos error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch todos'
    })
  }
})

// Create new todo
router.post('/', verifyToken, async (req, res) => {
  try {
    const { title, description, priority, dueDate, estimatedDuration, tags, aiGenerated } = req.body
    
    if (!title || !priority) {
      return res.status(400).json({
        success: false,
        message: 'Title and priority are required'
      })
    }
    
    const todos = await getCollection('todos')
    const todo = {
      userId: req.userId,
      title,
      description,
      priority,
      dueDate: dueDate ? new Date(dueDate) : null,
      completed: false,
      completedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      estimatedDuration,
      tags,
      aiGenerated: aiGenerated || false
    }
    
    const result = await todos.insertOne(todo)
    const newTodo = await todos.findOne({ _id: result.insertedId })
    
    res.status(201).json({
      success: true,
      todo: {
        id: newTodo._id.toString(),
        title: newTodo.title,
        description: newTodo.description,
        priority: newTodo.priority,
        dueDate: newTodo.dueDate ? new Date(newTodo.dueDate) : undefined,
        completed: newTodo.completed,
        createdAt: new Date(newTodo.createdAt),
        updatedAt: new Date(newTodo.updatedAt),
        estimatedDuration: newTodo.estimatedDuration,
        tags: newTodo.tags,
        aiGenerated: newTodo.aiGenerated
      }
    })
  } catch (error) {
    console.error('Create todo error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create todo'
    })
  }
})

// Update todo
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params
    const updates = req.body
    
    const todos = await getCollection('todos')
    const _id = new ObjectId(id)
    const set = { ...updates, updatedAt: new Date() }
    const result = await todos.updateOne(
      { _id, userId: req.userId },
      { 
        $set: set 
      }
    )
    
    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found'
      })
    }
    
    const updatedTodo = await todos.findOne({ _id, userId: req.userId })
    
    res.json({
      success: true,
      todo: {
        id: updatedTodo._id.toString(),
        title: updatedTodo.title,
        description: updatedTodo.description,
        priority: updatedTodo.priority,
        dueDate: updatedTodo.dueDate ? new Date(updatedTodo.dueDate) : undefined,
        completed: updatedTodo.completed,
        completedAt: updatedTodo.completedAt ? new Date(updatedTodo.completedAt) : undefined,
        createdAt: new Date(updatedTodo.createdAt),
        updatedAt: new Date(updatedTodo.updatedAt),
        estimatedDuration: updatedTodo.estimatedDuration,
        tags: updatedTodo.tags,
        aiGenerated: updatedTodo.aiGenerated
      }
    })
  } catch (error) {
    console.error('Update todo error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update todo'
    })
  }
})

// Delete todo
router.delete('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params
    
    const todos = await getCollection('todos')
    const _id = new ObjectId(id)
    const result = await todos.deleteOne({ _id, userId: req.userId })
    
    if (result.deletedCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'Todo not found'
      })
    }
    
    res.json({
      success: true,
      message: 'Todo deleted successfully'
    })
  } catch (error) {
    console.error('Delete todo error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to delete todo'
    })
  }
})

export default router
