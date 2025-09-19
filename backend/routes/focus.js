import express from 'express'
import { getCollection } from '../lib/mongodb.js'
import { verifyToken } from './auth.js'

const router = express.Router()

// Get all focus sessions for user
router.get('/', verifyToken, async (req, res) => {
  try {
    const sessions = await getCollection('focus_sessions')
    const userSessions = await sessions.find({ userId: req.userId }).toArray()
    
    const formattedSessions = userSessions.map(session => ({
      id: session._id.toString(),
      type: session.type,
      duration: session.duration,
      breakDuration: session.breakDuration,
      completed: session.completed,
      startTime: new Date(session.startTime),
      endTime: session.endTime ? new Date(session.endTime) : undefined,
      todoId: session.todoId
    }))
    
    res.json({
      success: true,
      sessions: formattedSessions
    })
  } catch (error) {
    console.error('Get focus sessions error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch focus sessions'
    })
  }
})

// Create new focus session
router.post('/', verifyToken, async (req, res) => {
  try {
    const { type, duration, breakDuration, completed, todoId } = req.body
    
    if (!type || !duration || !breakDuration) {
      return res.status(400).json({
        success: false,
        message: 'Type, duration, and breakDuration are required'
      })
    }
    
    const sessions = await getCollection('focus_sessions')
    const session = {
      userId: req.userId,
      type,
      duration,
      breakDuration,
      completed: completed || false,
      startTime: new Date(),
      endTime: null,
      todoId
    }
    
    const result = await sessions.insertOne(session)
    const newSession = await sessions.findOne({ _id: result.insertedId })
    
    res.status(201).json({
      success: true,
      session: {
        id: newSession._id.toString(),
        type: newSession.type,
        duration: newSession.duration,
        breakDuration: newSession.breakDuration,
        completed: newSession.completed,
        startTime: new Date(newSession.startTime),
        endTime: newSession.endTime ? new Date(newSession.endTime) : undefined,
        todoId: newSession.todoId
      }
    })
  } catch (error) {
    console.error('Create focus session error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to create focus session'
    })
  }
})

// Update focus session
router.put('/:id', verifyToken, async (req, res) => {
  try {
    const { id } = req.params
    const updates = req.body
    
    const sessions = await getCollection('focus_sessions')
    const result = await sessions.updateOne(
      { _id: id, userId: req.userId },
      { 
        $set: { 
          ...updates,
          updatedAt: new Date() 
        } 
      }
    )
    
    if (result.matchedCount === 0) {
      return res.status(404).json({
        success: false,
        message: 'Focus session not found'
      })
    }
    
    const updatedSession = await sessions.findOne({ _id: id, userId: req.userId })
    
    res.json({
      success: true,
      session: {
        id: updatedSession._id.toString(),
        type: updatedSession.type,
        duration: updatedSession.duration,
        breakDuration: updatedSession.breakDuration,
        completed: updatedSession.completed,
        startTime: new Date(updatedSession.startTime),
        endTime: updatedSession.endTime ? new Date(updatedSession.endTime) : undefined,
        todoId: updatedSession.todoId
      }
    })
  } catch (error) {
    console.error('Update focus session error:', error)
    res.status(500).json({
      success: false,
      message: 'Failed to update focus session'
    })
  }
})

export default router
