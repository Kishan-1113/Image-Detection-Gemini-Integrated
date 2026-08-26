const express = require('express');
const { chatWithAegisAI, generateDMCA } = require('../gemini');

const router = express.Router();

// 🤖 Chat endpoint with Aegis AI LLM
router.post('/chat', async (req, res) => {
    try {
        const { messages, contextData } = req.body;

        if (!messages || !Array.isArray(messages) || messages.length === 0) {
            return res.status(400).json({ error: "Messages array is required." });
        }

        const reply = await chatWithAegisAI(messages, contextData || {});

        res.json({ reply });
    } catch (err) {
        console.error("❌ AI Chat Route Error:", err.message);
        res.status(500).json({ error: err.message || "Failed to process AI chat request" });
    }
});

// ⚖️ Generate DMCA Notice endpoint
router.post('/legal-notice', async (req, res) => {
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
        console.error("❌ Legal Notice Route Error:", err.message);
        res.status(500).json({ error: err.message || "Failed to generate DMCA notice" });
    }
});

module.exports = router;
