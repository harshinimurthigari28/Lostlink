const mongoose = require('mongoose');
module.exports = mongoose.model('Item', new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  type: { type: String, enum: ['lost', 'found'], required: true },
  category: { type: String, default: 'Other' },
  location: { type: String, required: true },
  date: { type: Date, default: Date.now },
  contact: { type: String, required: true },
  image: { type: String, default: '' },
  status: { type: String, enum: ['open', 'claimed', 'resolved'], default: 'open' },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  savedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', default: [] }],
  comments: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    text: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  }],
}, { timestamps: true }));
