import { Router } from 'express'
import { Episode } from '../models/Episode'
import { requireEditor } from '../middleware/auth'

export const episodesRouter = Router()
episodesRouter.use(requireEditor)

// GET /api/editor/episodes
episodesRouter.get('/episodes', async (req, res) => {
  try {
    const { podcastId, published } = req.query
    const filter: Record<string, unknown> = {}
    if (podcastId) filter.podcastId = podcastId
    if (published !== undefined) filter.published = published === 'true'
    const episodes = await Episode.find(filter)
      .populate('podcastId', 'title category')
      .sort({ publishedAt: -1 })
      .limit(100)
    res.json(episodes)
  } catch {
    res.status(500).json({ error: 'Failed to fetch episodes' })
  }
})

// GET /api/editor/episodes/:id
episodesRouter.get('/episodes/:id', async (req, res) => {
  try {
    const ep = await Episode.findById(req.params.id).populate('podcastId', 'title')
    if (!ep) { res.status(404).json({ error: 'Not found' }); return }
    res.json(ep)
  } catch {
    res.status(500).json({ error: 'Failed to fetch episode' })
  }
})

// PATCH /api/editor/episodes/:id
episodesRouter.patch('/episodes/:id', async (req, res) => {
  try {
    const { published, featured, explicit, title, summary, tags, collectionId } = req.body
    const ep = await Episode.findByIdAndUpdate(
      req.params.id,
      { published, featured, explicit, title, summary, tags, collectionId },
      { new: true, omitUndefined: true }
    )
    if (!ep) { res.status(404).json({ error: 'Not found' }); return }
    res.json(ep)
  } catch {
    res.status(500).json({ error: 'Failed to update episode' })
  }
})
