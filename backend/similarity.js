/**
 * Computes Cosine Similarity between two 1D vector arrays.
 */
function cosineSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) {
    return 0;
  }

  const dotProduct = vecA.reduce((sum, val, idx) => sum + (val * vecB[idx]), 0);
  const magnitudeA = Math.sqrt(vecA.reduce((sum, val) => sum + (val * val), 0));
  const magnitudeB = Math.sqrt(vecB.reduce((sum, val) => sum + (val * val), 0));

  if (magnitudeA === 0 || magnitudeB === 0) return 0;
  return dotProduct / (magnitudeA * magnitudeB);
}

/**
 * Returns piracy risk level based on similarity threshold.
 */
function getPiracyLevel(score) {
  if (score > 0.85) return 'HIGH ⚠️';
  if (score > 0.65) return 'MEDIUM ⚠️';
  return 'LOW';
}

module.exports = {
  cosineSimilarity,
  getPiracyLevel
};