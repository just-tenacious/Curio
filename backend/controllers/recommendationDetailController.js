const RecommendationDetail = require('../models/RecommendationDetail');

// Create a new recommendation detail
exports.createDetail = async (req, res) => {
  try {
    const detail = new RecommendationDetail(req.body);
    const savedDetail = await detail.save();
    res.status(201).json(savedDetail);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get all recommendation details
exports.getAllDetails = async (req, res) => {
  try {
    const details = await RecommendationDetail.find().populate('recommendationId');
    res.status(200).json(details);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get a single detail by ID
exports.getDetailById = async (req, res) => {
  try {
    const detail = await RecommendationDetail.findById(req.params.id).populate('recommendationId');
    if (!detail) return res.status(404).json({ message: 'Detail not found' });
    res.status(200).json(detail);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update a detail by ID
exports.updateDetail = async (req, res) => {
  try {
    const updatedDetail = await RecommendationDetail.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedDetail) return res.status(404).json({ message: 'Detail not found' });
    res.status(200).json(updatedDetail);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Delete a detail by ID
exports.deleteDetail = async (req, res) => {
  try {
    const deletedDetail = await RecommendationDetail.findByIdAndDelete(req.params.id);
    if (!deletedDetail) return res.status(404).json({ message: 'Detail not found' });
    res.status(200).json({ message: 'Detail deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
