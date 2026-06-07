import { Router } from 'express'
import { Podcast } from '../models/Podcast'
import { Episode } from '../models/Episode'
import { requireApiKey } from '../middleware/apiKey'

export const publicRouter = Router()
publicRouter.use(requireApiKey)

// GET /api/public/podcasts — published podcasts for Public System
publicRouter.get('/podcasts', async (req, res) => {
  try {
    const { featured, sort, category, q } = req.query
    const filter: Record<string, unknown> = { status: 'published' }
    if (featured === 'true') filter.featured = true
    if (category) filter.category = category
    if (q) filter.title = { $regex: q, $options: 'i' }
    const sortOpt = sort === 'trending' ? { rating: -1 } : { createdAt: -1 }
    const podcasts = await Podcast.find(filter).sort(sortOpt).limit(40)
    res.json(podcasts)
  } catch {
    res.status(500).json({ error: 'Failed to fetch podcasts' })
  }
})

// GET /api/public/podcasts/:id
publicRouter.get('/podcasts/:id', async (req, res) => {
  try {
    const podcast = await Podcast.findById(req.params.id)
    if (!podcast || podcast.status !== 'published') {
      res.status(404).json({ error: 'Not found' }); return
    }
    res.json(podcast)
  } catch {
    res.status(500).json({ error: 'Failed to fetch podcast' })
  }
})

// GET /api/public/podcasts/:id/episodes
publicRouter.get('/podcasts/:id/episodes', async (req, res) => {
  try {
    const episodes = await Episode.find({ podcastId: req.params.id, published: true })
      .sort({ publishedAt: -1 })
    res.json(episodes)
  } catch {
    res.status(500).json({ error: 'Failed to fetch episodes' })
  }
})

// GET /api/public/episodes/:id
publicRouter.get('/episodes/:id', async (req, res) => {
  try {
    const ep = await Episode.findById(req.params.id)
    if (!ep || !ep.published) { res.status(404).json({ error: 'Not found' }); return }
    // Increment listen count
    await Episode.findByIdAndUpdate(req.params.id, { $inc: { listens: 1 } })
    res.json(ep)
  } catch {
    res.status(500).json({ error: 'Failed to fetch episode' })
  }
})
