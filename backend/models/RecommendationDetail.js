const mongoose = require('mongoose');

const recommendationDetailSchema = new mongoose.Schema({
  recommendationId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'RecommendationMaster',
    required: true
  },
  // Fields from master fetched at creation/update
  masterTitle: { type: String, required: true },
  masterDesc: { type: String },
  masterIcon: { type: String },

  category: { type: String, required: true },
  icon: { type: String },
  name: { type: String, required: true },
  img: { type: String },
  desc: { type: String },
  gender: { type: String, enum: ['male', 'female', 'unisex'], required: true },
  faceShape: { type: [String], default: [] },
  bodyType: { type: [String], default: [] },
  occasion: { type: String },
  season: { type: [String], default: [] },
  footwearPairing: { type: [String], default: [] },
  accessories: { type: [String], default: [] }
}, { timestamps: true });

module.exports = mongoose.model('RecommendationDetail', recommendationDetailSchema);
