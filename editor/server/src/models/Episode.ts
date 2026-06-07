import mongoose from 'mongoose'

const EpisodeSchema = new mongoose.Schema({
  podcastId: { type: mongoose.Schema.Types.ObjectId, ref: 'Podcast', required: true },
  adminEpisodeId: { type: String, default: '' },
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  audioUrl: { type: String, default: '' },
  imageUrl: { type: String, default: '' },
  duration: { type: Number, default: 0 },
  published: { type: Boolean, default: true },
  featured: { type: Boolean, default: false },
  explicit: { type: Boolean, default: false },
  tags: { type: [String], default: [] },
  summary: { type: String, default: '' },
  collectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection', default: null },
  publishedAt: { type: Date, default: null },
  listens: { type: Number, default: 0 },
  downloads: { type: Number, default: 0 },
}, { timestamps: true })

export const Episode = mongoose.model('Episode', EpisodeSchema)
