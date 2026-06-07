import mongoose from 'mongoose'

const PodcastSchema = new mongoose.Schema({
  adminId: { type: String, required: true, unique: true },
  title: { type: String, default: '' },
  description: { type: String, default: '' },
  imageUrl: { type: String, default: '' },
  feedUrl: { type: String, default: '' },
  category: { type: String, default: 'Uncategorized' },
  tags: { type: [String], default: [] },
  summary: { type: String, default: '' },
  featured: { type: Boolean, default: false },
  explicit: { type: Boolean, default: false },
  collectionId: { type: mongoose.Schema.Types.ObjectId, ref: 'Collection', default: null },
  status: {
    type: String,
    enum: ['pending', 'in_review', 'approved', 'rejected', 'published'],
    default: 'pending',
  },
  priority: { type: String, enum: ['high', 'normal', 'low'], default: 'normal' },
  submitter: { type: String, default: 'System' },
  rating: { type: Number, default: 0 },
}, { timestamps: true })

export const Podcast = mongoose.model('Podcast', PodcastSchema)
