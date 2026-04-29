const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const { uploadCloudinary } = require('../utils/cloudinaryConfig');

const router = express.Router();

// @desc    Upload an image to Cloudinary
// @route   POST /api/upload
// @access  Private
router.post('/', protect, uploadCloudinary.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }
  res.json({
    url: req.file.path,
    public_id: req.file.filename
  });
});

module.exports = router;
