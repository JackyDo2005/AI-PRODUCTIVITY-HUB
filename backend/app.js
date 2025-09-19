import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { connectToDatabase } from './lib/mongodb.js'
import authRoutes from './routes/auth.js'
import todoRoutes from './routes/todos.js'
import focusRoutes from './routes/focus.js'
import aiRoutes from './routes/ai.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

dotenv.config({ path: join(__dirname, '.env') })

const app = express()

// Dynamic CORS: allow configured frontend URL(s) and localhost
const allowedOrigins = [
  process.env.FRONTEND_URL,
  'http://localhost:5173',
  'https://localhost:5173'
].filter(Boolean)

// Optional regex to allow all your Vercel assigned preview domains for this project
// Example env value: ^https:\/\/web-track-naver-vietnam-ai-hackathon-jacky-do2005-[a-z0-9]+\.vercel\.app$
const allowedRegex = process.env.CORS_ALLOWED_REGEX ? new RegExp(process.env.CORS_ALLOWED_REGEX) : null

app.use(cors({
  origin: (origin, callback) => {
    // Allow server-to-server and same-origin requests with no Origin header
    if (!origin) return callback(null, true)

    if (allowedOrigins.includes(origin)) return callback(null, true)

    if (allowedRegex && allowedRegex.test(origin)) return callback(null, true)

    // Allow Vercel assigned domain if exposed via env
    if (process.env.VERCEL_URL) {
      const vercelOrigin = `https://${process.env.VERCEL_URL}`
      if (origin === vercelOrigin) return callback(null, true)
    }

    return callback(new Error('Not allowed by CORS'))
  },
  credentials: true
}))
app.use(express.json())

// Ensure DB connection initialized for serverless
connectToDatabase().catch((e) => console.error('Mongo init error', e))

app.use('/api/auth', authRoutes)
app.use('/api/todos', todoRoutes)
app.use('/api/focus', focusRoutes)
app.use('/api/ai', aiRoutes)

app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'AI Productivity Hub API is running' })
})

export default app


