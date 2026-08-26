const express = require('express');
const multer = require('multer');
const os = require('os');
const path = require('path');
const fs = require('fs');

const { getEmbedding } = require('../embedding');
const { cosineSimilarity, getPiracyLevel } = require('../similarity');

const uploadDir = path.join(os.tmpdir(), 'aegis_uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const router = express.Router();
const upload = multer({ dest: uploadDir });

/**
 * Endpoint: POST /compare
 * Compares two uploaded visual assets using vector embeddings
 * and calculates their cosine similarity metric and risk evaluation level.
 */
router.post('/', upload.array('images', 2), async (req, res) => {
  try {
    const files = req.files;

    if (!files || files.length !== 2) {
      return res.status(400).json({
        error: "Please upload exactly 2 images using the field name 'images'"
      });
    }

    const [firstAsset, secondAsset] = files;

    // Retrieve visual feature vector embeddings
    const embedding1 = await getEmbedding(firstAsset.path);
    const embedding2 = await getEmbedding(secondAsset.path);

    // Calculate cosine similarity distance
    const similarityScore = cosineSimilarity(embedding1, embedding2);
    const formattedPercentage = (similarityScore * 100).toFixed(2);

    res.json({
      similarity: `${formattedPercentage}%`,
      rawScore: Number(similarityScore.toFixed(4)),
      piracyLevel: getPiracyLevel(similarityScore)
    });

  } catch (error) {
    console.error('Image similarity comparison error:', error.message);
    res.status(500).json({
      error: 'Failed to complete image vector comparison'
    });
  }
});

module.exports = router;