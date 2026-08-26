const express = require('express');
const multer = require('multer');
const os = require('os');
const path = require('path');
const fs = require('fs');

const { analyzeImage } = require('../gemini');

const uploadDir = path.join(os.tmpdir(), 'aegis_uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const router = express.Router();
const upload = multer({ dest: uploadDir });

/**
 * Endpoint: POST /analyze
 * Analyzes uploaded visual creation using Gemini 3.6 Flash and returns subject entity and search queries.
 */
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ error: 'No image file uploaded' });
    }

    const analysis = await analyzeImage(file.path);

    res.json({
      message: 'Image analyzed successfully',
      entity: analysis.entity,
      queries: analysis.queries
    });

  } catch (error) {
    console.error('Analyze route error:', error);
    res.status(500).json({ error: 'Image analysis failed' });
  }
});

module.exports = router;