import { Router } from 'express'
import { Collection } from '../models/Collection'
import { requireEditor } from '../middleware/auth'

export const collectionsRouter = Router()
collectionsRouter.use(requireEditor)

// GET /api/editor/collections
collectionsRouter.get('/collections', async (_req, res) => {
  try {
    const cols = await Collection.find().sort({ updatedAt: -1 })
    res.json(cols)
  } catch {
    res.status(500).json({ error: 'Failed to fetch collections' })
  }
})

// POST /api/editor/collections
collectionsRouter.post('/collections', async (req, res) => {
  try {
    const { name, description, icon } = req.body
    if (!name) { res.status(400).json({ error: 'Name required' }); return }
    const col = await Collection.create({ name, description, icon: icon ?? 'folder' })
    res.status(201).json(col)
  } catch {
    res.status(500).json({ error: 'Failed to create collection' })
  }
})

// PATCH /api/editor/collections/:id
collectionsRouter.patch('/collections/:id', async (req, res) => {
  try {
    const col = await Collection.findByIdAndUpdate(req.params.id, req.body, { new: true })
    if (!col) { res.status(404).json({ error: 'Not found' }); return }
    res.json(col)
  } catch {
    res.status(500).json({ error: 'Failed to update collection' })
  }
})

// DELETE /api/editor/collections/:id
collectionsRouter.delete('/collections/:id', async (req, res) => {
  try {
    await Collection.findByIdAndDelete(req.params.id)
    res.status(204).end()
  } catch {
    res.status(500).json({ error: 'Failed to delete collection' })
  }
})
