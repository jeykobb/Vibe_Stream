import { Router } from 'express'
import { Podcast } from '../models/Podcast'
import { Episode } from '../models/Episode'
import { requireEditor } from '../middleware/auth'
import { z } from 'zod'

export const podcastsRouter = Router()
podcastsRouter.use(requireEditor)

// GET /api/editor/queue — list podcasts by status
podcastsRouter.get('/queue', async (req, res) => {
  try {
    const { status = 'pending', q } = req.query
    const filter: Record<string, unknown> = status === 'all' ? {} : { status }
    if (q) filter.title = { $regex: q, $options: 'i' }
    const podcasts = await Podcast.find(filter).sort({ createdAt: -1 }).limit(50)
    res.json(podcasts)
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch queue' })
  }
})

// GET /api/editor/stats
podcastsRouter.get('/stats', async (_req, res) => {
  try {
    const [pending, inReview, published, scheduled] = await Promise.all([
      Podcast.countDocuments({ status: 'pending' }),
      Podcast.countDocuments({ status: 'in_review' }),
      Podcast.countDocuments({ status: 'published' }),
      Podcast.countDocuments({ status: 'approved' }),
    ])
    const totalListens = await Episode.aggregate([
      { $group: { _id: null, total: { $sum: '$listens' } } },
    ])
    const totalDownloads = await Episode.aggregate([
      { $group: { _id: null, total: { $sum: '$downloads' } } },
    ])
    res.json({
      pendingReviews: pending,
      drafts: inReview,
      publishedToday: published,
      scheduled,
      totalListens: totalListens[0]?.total ?? 0,
      totalDownloads: totalDownloads[0]?.total ?? 0,
      activeFeatures: 3,
    })
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stats' })
  }
})

// GET /api/editor/podcasts/:id
podcastsRouter.get('/podcasts/:id', async (req, res) => {
  try {
    const podcast = await Podcast.findById(req.params.id)
    if (!podcast) { res.status(404).json({ error: 'Not found' }); return }
    res.json(podcast)
  } catch {
    res.status(500).json({ error: 'Failed to fetch podcast' })
  }
})

const updateSchema = z.object({
  title: z.string().optional(),
  description: z.string().optional(),
  summary: z.string().optional(),
  tags: z.array(z.string()).optional(),
  featured: z.boolean().optional(),
  explicit: z.boolean().optional(),
  collectionId: z.string().nullable().optional(),
  status: z.enum(['pending', 'in_review', 'approved', 'rejected', 'published']).optional(),
  priority: z.enum(['high', 'normal', 'low']).optional(),
  category: z.string().optional(),
})

// PATCH /api/editor/podcasts/:id
podcastsRouter.patch('/podcasts/:id', async (req, res) => {
  try {
    const result = updateSchema.safeParse(req.body)
    if (!result.success) { res.status(400).json({ error: result.error.issues }); return }
    const podcast = await Podcast.findByIdAndUpdate(req.params.id, result.data, { new: true })
    if (!podcast) { res.status(404).json({ error: 'Not found' }); return }
    res.json(podcast)
  } catch {
    res.status(500).json({ error: 'Failed to update podcast' })
  }
})

// POST /api/editor/podcasts/ingest — pull from Admin API
podcastsRouter.post('/podcasts/ingest', async (req, res) => {
  try {
    const { adminId, title, description, imageUrl, feedUrl, category, submitter } = req.body
    const existing = await Podcast.findOne({ adminId })
    if (existing) { res.status(409).json({ error: 'Already ingested', podcast: existing }); return }
    const podcast = await Podcast.create({
      adminId, title, description, imageUrl, feedUrl, category,
      submitter: submitter ?? 'Admin System',
      status: 'pending',
    })
    res.status(201).json(podcast)
  } catch {
    res.status(500).json({ error: 'Failed to ingest podcast' })
  }
})
