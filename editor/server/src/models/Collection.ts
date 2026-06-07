import mongoose from 'mongoose'

const CollectionSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String, default: '' },
  icon: { type: String, default: 'folder' },
  podcastIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Podcast' }],
  episodeIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Episode' }],
}, { timestamps: true })

export const Collection = mongoose.model('Collection', CollectionSchema)
