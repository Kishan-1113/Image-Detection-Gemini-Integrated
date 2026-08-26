const axios = require('axios');
const fs = require('fs');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;

/**
 * Converts a local image file to a base64 encoded string.
 */
const imageToBase64 = (filePath) => {
  const fileBuffer = fs.readFileSync(filePath);
  return fileBuffer.toString('base64');
};

/**
 * Analyzes an input image using Gemini 3.6 Flash to extract the subject entity
 * and generate targeted image search queries for web piracy scanning.
 */
const analyzeImage = async (imagePath) => {
  try {
    if (!GEMINI_API_KEY) {
      throw new Error('Gemini API key is not configured in environment variables');
    }

    const base64Image = imageToBase64(imagePath);

    const prompt = `
Analyze the attached visual asset and identify its primary subject, visual composition, and key descriptors.
Generate precise, high-accuracy reverse-search terms to locate duplicate or derivative copies online.

Return ONLY a valid JSON object in the exact format:
{
  "entity": "concise name of the main subject, entity, character, or artwork title",
  "queries": [
    "specific query with entity and visual style",
    "query focusing on main subject and distinctive visual features",
    "query with artist, studio, or concept theme",
    "query focusing on unique color palette and composition"
  ]
}

Strict requirements:
- Do not output markdown codeblock syntax (no backticks).
- Do not include explanatory text before or after the JSON.
- Ensure all query strings are descriptive and effective for image search engines.
`;

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [
          {
            parts: [
              { text: prompt },
              {
                inlineData: {
                  mimeType: 'image/jpeg',
                  data: base64Image
                }
              }
            ]
          }
        ]
      }
    );

    let rawText = response.data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
    rawText = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();

    try {
      const parsed = JSON.parse(rawText);
      return {
        entity: parsed.entity || 'Visual Asset',
        queries: Array.isArray(parsed.queries) ? parsed.queries.slice(0, 5) : []
      };
    } catch (parseError) {
      console.warn('Gemini response JSON parsing fallback used:', parseError.message);
      return {
        entity: 'Digital Artwork',
        queries: [
          'digital artwork composition',
          'original visual concept',
          'digital asset illustration'
        ]
      };
    }

  } catch (error) {
    console.error('Gemini image analysis error:', error.response?.data || error.message);
    return {
      entity: 'Digital Creation',
      queries: [
        'digital artwork composition',
        'original visual concept',
        'digital asset illustration'
      ]
    };
  }
};

/**
 * Helper to generate search query strings array.
 */
const generateQueries = async (imagePath) => {
  const analysis = await analyzeImage(imagePath);
  return analysis.queries;
};

/**
 * Handles multi-turn conversational interaction with the Aegis AI IP Assistant.
 */
const chatWithAegisAI = async (messages, contextData = {}) => {
  try {
    if (!GEMINI_API_KEY) {
      throw new Error('Gemini API key is missing');
    }

    const systemPrompt = `You are Aegis AI, an expert Intellectual Property (IP) Defense & Digital Forensic Assistant.
You assist creators, photographers, and studios in protecting visual creations, handling DMCA takedowns, understanding image similarity metrics, and applying steganography/watermarking.

Current application context:
${JSON.stringify(contextData, null, 2)}

Provide clear, professional, markdown-formatted responses with bullet points, actionable steps, and legal clarity.`;

    const contents = [
      {
        role: 'user',
        parts: [{ text: systemPrompt }]
      },
      {
        role: 'model',
        parts: [{ text: 'Greetings. I am Aegis AI, your Intellectual Property & Forensic Assistant. How can I assist you today?' }]
      }
    ];

    for (const msg of messages) {
      contents.push({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      });
    }

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${GEMINI_API_KEY}`,
      { contents }
    );

    const reply = response.data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!reply) {
      throw new Error('No content returned from Gemini model');
    }

    return reply;

  } catch (error) {
    console.error('Aegis AI Chat error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error?.message || error.message || 'Failed to process chat query');
  }
};

/**
 * Generates a formal DMCA Takedown Notice using Gemini 3.6 Flash.
 */
const generateDMCA = async ({ ownerName, assetName, originalUrl, infringingUrl, similarityScore }) => {
  try {
    if (!GEMINI_API_KEY) {
      throw new Error('Gemini API key is missing');
    }

    const prompt = `
Generate a formal, legally sound DMCA Takedown Notice pursuant to 17 U.S.C. § 512(c)(3).

Notice Information:
- Copyright Holder: ${ownerName || 'Copyright Owner'}
- Protected Work Title: ${assetName || 'Original Visual Creation'}
- Authorized Source URL: ${originalUrl || 'https://creator-portfolio.com/original-work'}
- Infringing Target URL: ${infringingUrl || 'https://infringing-site.com/stolen-work'}
- Visual Similarity Rating: ${similarityScore || 'High Match'}

Format the document cleanly in Markdown with complete statutory declarations, good-faith belief statements, and contact details placeholders.
`;

    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.6-flash:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{ parts: [{ text: prompt }] }]
      }
    );

    return response.data?.candidates?.[0]?.content?.parts?.[0]?.text || 'Unable to generate DMCA notice.';

  } catch (error) {
    console.error('DMCA Notice Generation error:', error.response?.data || error.message);
    throw new Error(error.response?.data?.error?.message || error.message || 'DMCA Notice generation failed');
  }
};

module.exports = {
  analyzeImage,
  generateQueries,
  chatWithAegisAI,
  generateDMCA
};
