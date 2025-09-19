import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import { getCollection } from './mongodb'
import { ObjectId } from 'mongodb'

const JWT_SECRET = import.meta.env.VITE_JWT_SECRET || 'your-secret-key'

export interface User {
  _id?: ObjectId
  email: string
  password: string
  name: string
  createdAt: Date
  updatedAt: Date
}

export interface AuthResponse {
  success: boolean
  user?: {
    _id: string
    email: string
    name: string
    createdAt: Date
    updatedAt: Date
  }
  token?: string
  message?: string
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 12)
}

export async function comparePassword(password: string, hashedPassword: string): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword)
}

export function generateToken(userId: string): string {
  return jwt.sign({ userId }, JWT_SECRET, { expiresIn: '7d' })
}

export function verifyToken(token: string): { userId: string } | null {
  try {
    return jwt.verify(token, JWT_SECRET) as { userId: string }
  } catch {
    return null
  }
}

export async function createUser(email: string, password: string, name: string): Promise<AuthResponse> {
  try {
    const users = await getCollection('users')
    
    // Check if user already exists
    const existingUser = await users.findOne({ email })
    if (existingUser) {
      return { success: false, message: 'User already exists' }
    }
    
    // Hash password
    const hashedPassword = await hashPassword(password)
    
    // Create user
    const user: User = {
      email,
      password: hashedPassword,
      name,
      createdAt: new Date(),
      updatedAt: new Date()
    }
    
    const result = await users.insertOne(user as any)
    const newUser = await users.findOne({ _id: result.insertedId })
    
    if (!newUser) {
      return { success: false, message: 'Failed to create user' }
    }
    
    const token = generateToken(newUser._id.toString())
    
    return {
      success: true,
      user: {
        _id: newUser._id.toString(),
        email: newUser.email,
        name: newUser.name,
        createdAt: newUser.createdAt,
        updatedAt: newUser.updatedAt
      },
      token
    }
  } catch (error) {
    console.error('Create user error:', error)
    return { success: false, message: 'Server error' }
  }
}

export async function loginUser(email: string, password: string): Promise<AuthResponse> {
  try {
    const users = await getCollection('users')
    const user = await users.findOne({ email })
    
    if (!user) {
      return { success: false, message: 'User not found' }
    }
    
    const isValidPassword = await comparePassword(password, user.password)
    if (!isValidPassword) {
      return { success: false, message: 'Invalid password' }
    }
    
    const token = generateToken(user._id.toString())
    
    return {
      success: true,
      user: {
        _id: user._id.toString(),
        email: user.email,
        name: user.name,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt
      },
      token
    }
  } catch (error) {
    console.error('Login error:', error)
    return { success: false, message: 'Server error' }
  }
}

export async function getUserById(userId: string): Promise<{
  _id: string
  email: string
  name: string
  createdAt: Date
  updatedAt: Date
} | null> {
  try {
    const users = await getCollection('users')
    const user = await users.findOne({ _id: new ObjectId(userId) })
    
    if (!user) return null
    
    return {
      _id: user._id?.toString() || '',
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt
    }
  } catch (error) {
    console.error('Get user error:', error)
    return null
  }
}
