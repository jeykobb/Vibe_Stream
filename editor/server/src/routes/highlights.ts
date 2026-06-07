import { Router } from 'express'
import { Highlight } from '../models/Highlight'
import { requireEditor } from '../middleware/auth'

export const highlightsRouter = Router()
highlightsRouter.use(requireEditor)

// GET /api/editor/highlights
highlightsRouter.get('/highlights', async (req, res) => {
  try {
    const { episodeId, status } = req.query
    const filter: Record<string, unknown> = {}
    if (episodeId) filter.episodeId = episodeId
    if (status) filter.status = status
    const highlights = await Highlight.find(filter)
      .populate('episodeId', 'title audioUrl')
      .sort({ createdAt: -1 })
    res.json(highlights)
  } catch {
    res.status(500).json({ error: 'Failed to fetch highlights' })
  }
})

// PATCH /api/editor/highlights/:id
highlightsRouter.patch('/highlights/:id', async (req, res) => {
  try {
    const { status, startSec, endSec, description, tags } = req.body
    const h = await Highlight.findByIdAndUpdate(
      req.params.id,
      { status, startSec, endSec, description, tags },
      { new: true, omitUndefined: true }
    )
    if (!h) { res.status(404).json({ error: 'Not found' }); return }
    res.json(h)
  } catch {
    res.status(500).json({ error: 'Failed to update highlight' })
  }
})

// POST /api/editor/highlights — create new highlight clip
highlightsRouter.post('/highlights', async (req, res) => {
  try {
    const { episodeId, audioUrl, startSec, endSec, description, tags } = req.body
    if (!episodeId) { res.status(400).json({ error: 'episodeId required' }); return }
    const h = await Highlight.create({ episodeId, audioUrl, startSec, endSec, description, tags })
    res.status(201).json(h)
  } catch {
    res.status(500).json({ error: 'Failed to create highlight' })
  }
})
