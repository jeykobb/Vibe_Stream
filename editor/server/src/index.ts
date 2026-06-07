import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import mongoose from 'mongoose'
import dotenv from 'dotenv'
import { podcastsRouter } from './routes/podcasts'
import { episodesRouter } from './routes/episodes'
import { collectionsRouter } from './routes/collections'
import { highlightsRouter } from './routes/highlights'
import { publicRouter } from './routes/public'

dotenv.config()

const app = express()

app.use(helmet())
app.use(cors({
  origin: [
    process.env.CLIENT_URL ?? 'http://localhost:5173',
    'http://localhost:3000',
  ],
  credentials: true,
}))
app.use(express.json())

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'editor-server' }))

// Editor routes (JWT protected)
app.use('/api/editor', podcastsRouter)
app.use('/api/editor', episodesRouter)
app.use('/api/editor', collectionsRouter)
app.use('/api/editor', highlightsRouter)

// Public routes (API key protected — consumed by Public System)
app.use('/api/public', publicRouter)

const PORT = process.env.PORT ?? 4001
const MONGO_URI = process.env.MONGODB_URI

if (!MONGO_URI) {
  console.error('❌ MONGODB_URI is not set in .env')
  process.exit(1)
}

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB connected')
    app.listen(PORT, () => {
      console.log(`🚀 Editor API running on http://localhost:${PORT}`)
    })
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err)
    process.exit(1)
  })
