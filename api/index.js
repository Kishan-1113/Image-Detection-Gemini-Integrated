const express = require('express');
const cors = require('cors');
const path = require('path');

const compareRoute = require('../backend/routes/compare');
const externalRoute = require('../backend/routes/external');
const analyzeRoute = require('../backend/routes/analyze');
const aiRoute = require('../backend/routes/ai');

const app = express();

app.use(cors());
app.use(express.json());

// Support both /api/* and root paths when routed by Vercel serverless functions
app.use('/api/compare', compareRoute);
app.use('/api/external-search', externalRoute);
app.use('/api/analyze', analyzeRoute);
app.use('/api/ai', aiRoute);

app.use('/compare', compareRoute);
app.use('/external-search', externalRoute);
app.use('/analyze', analyzeRoute);
app.use('/ai', aiRoute);

app.get('/api', (req, res) => {
  res.json({
    status: 'online',
    service: 'AegisGuard Vercel Serverless API',
    timestamp: new Date().toISOString()
  });
});

module.exports = app;
