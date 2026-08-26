const axios = require('axios');
const fs = require('fs');

const API_KEY = process.env.SERP_API_KEY;

/**
 * Searches Google Images via SerpApi for a given query string
 * and returns candidate image metadata.
 */
async function fetchImageCandidates(query) {
  try {
    if (!API_KEY) {
      console.warn('SerpApi API key missing in environment');
      return [];
    }

    const url = `https://serpapi.com/search.json?q=${encodeURIComponent(query)}&tbm=isch&api_key=${API_KEY}`;

    const response = await axios.get(url, { timeout: 12000 });
    const imageResults = response.data.images_results || [];

    return imageResults
      .slice(0, 8)
      .map(item => ({
        originalUrl: item.original,
        thumbnailUrl: item.thumbnail,
        title: item.title || 'Web Image Match',
        sourceUrl: item.link || item.original
      }))
      .filter(item => item.originalUrl && (item.originalUrl.startsWith('http://') || item.originalUrl.startsWith('https://')));

  } catch (error) {
    console.error(`Error querying SerpApi for "${query}":`, error.message);
    return [];
  }
}

/**
 * Downloads a candidate image file to a temporary disk path with user-agent spoofing and timeout handling.
 */
async function downloadCandidateImage(url, destPath) {
  try {
    const writer = fs.createWriteStream(destPath);

    const response = await axios({
      url,
      method: 'GET',
      responseType: 'stream',
      timeout: 10000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8'
      }
    });

    response.data.pipe(writer);

    return new Promise((resolve, reject) => {
      writer.on('finish', resolve);
      writer.on('error', (err) => {
        fs.unlink(destPath, () => reject(err));
      });
    });

  } catch (error) {
    if (fs.existsSync(destPath)) {
      fs.unlinkSync(destPath);
    }
    throw new Error(`Failed to download image from ${url}`);
  }
}

module.exports = {
  fetchImageCandidates,
  downloadCandidateImage
};