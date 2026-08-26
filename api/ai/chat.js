const express = require('express');
const cors = require('cors');
const { chatWithAegisAI } = require('../../backend/gemini');

const app = express();
app.use(cors());
app.use(express.json());

app.post('*', async (req, res) => {
  try {
    const { messages, contextData } = req.body;
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({ error: "Messages array is required." });
    }
    const reply = await chatWithAegisAI(messages, contextData || {});
    res.json({ reply });
  } catch (err) {
    console.error("AI Chat Serverless Error:", err.message);
    res.status(500).json({ error: err.message || "Failed to process AI chat request" });
  }
});

module.exports = app;
