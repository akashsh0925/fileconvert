import express from 'express'
import { createServer } from 'http'
import { Server } from 'socket.io'
import cors from 'cors'
import helmet from 'helmet'
import { Redis } from 'ioredis'
import { config } from './config.js'
import { initDB } from './db.js'
import { redisConnection } from './queue.js'
import authRouter from './routes/auth.js'
import jobsRouter from './routes/jobs.js'
import convertRouter from './routes/convert.js'

const app = express()
const httpServer = createServer(app)

const io = new Server(httpServer, {
  cors: {
    origin: config.frontendUrl,
    methods: ['GET', 'POST']
  }
})

// Middleware
app.use(helmet({ crossOriginResourcePolicy: false }))
app.use(cors({ origin: config.frontendUrl, credentials: true }))
app.use(express.json())
app.set('trust proxy', 1)

// Routes
app.use('/api/auth', authRouter)
app.use('/api/jobs', jobsRouter)
app.use('/api/convert', convertRouter)

app.get('/health', (_, res) => res.json({ status: 'ok' }))

// Global error handler
app.use((err, req, res, _next) => {
  console.error(err)
  res.status(500).json({ error: 'Internal server error' })
})

// Socket.IO — clients subscribe to job updates by joining room `job:<id>`
io.on('connection', (socket) => {
  socket.on('subscribe', (jobId) => {
    socket.join(`job:${jobId}`)
  })
  socket.on('unsubscribe', (jobId) => {
    socket.leave(`job:${jobId}`)
  })
})

// Redis subscriber — worker publishes job updates here
const subscriber = new Redis(config.redis.url, { maxRetriesPerRequest: null })
subscriber.subscribe('job-updates')
subscriber.on('message', (channel, message) => {
  if (channel !== 'job-updates') return
  try {
    const data = JSON.parse(message)
    io.to(`job:${data.jobId}`).emit('job-update', data)
  } catch {}
})

async function start() {
  await initDB()
  httpServer.listen(config.port, () => {
    console.log(`API running on port ${config.port}`)
  })
}

start().catch(console.error)
