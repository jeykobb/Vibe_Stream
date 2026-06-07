import mongoose from 'mongoose'

const HighlightSchema = new mongoose.Schema({
  episodeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Episode', required: true },
  audioUrl: { type: String, default: '' },
  startSec: { type: Number, default: 0 },
  endSec: { type: Number, default: 30 },
  description: { type: String, default: '' },
  tags: { type: [String], default: [] },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected'],
    default: 'pending',
  },
}, { timestamps: true })

export const Highlight = mongoose.model('Highlight', HighlightSchema)
