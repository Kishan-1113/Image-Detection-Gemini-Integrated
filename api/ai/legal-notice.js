const express = require('express');
const cors = require('cors');
const { generateDMCA } = require('../../backend/gemini');

const app = express();
app.use(cors());
app.use(express.json());

app.post('*', async (req, res) => {
  try {
    const { ownerName, assetName, originalUrl, infringingUrl, similarityScore } = req.body;
    const notice = await generateDMCA({
      ownerName,
      assetName,
      originalUrl,
      infringingUrl,
      similarityScore
    });
    res.json({ notice });
  } catch (err) {
    console.error("Legal Notice Serverless Error:", err.message);
    res.status(500).json({ error: err.message || "Failed to generate DMCA notice" });
  }
});

module.exports = app;
