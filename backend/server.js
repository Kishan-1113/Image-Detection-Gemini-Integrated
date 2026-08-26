require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');

const compareRoute = require('./routes/compare');
const externalRoute = require('./routes/external');
const analyzeRoute = require('./routes/analyze');
const aiRoute = require('./routes/ai');

const app = express();

// Middleware setup
app.use(cors());
app.use(express.json());

// Main application API endpoints
app.use('/compare', compareRoute);
app.use('/external-search', externalRoute);
app.use('/analyze', analyzeRoute);
app.use('/ai', aiRoute);

// Static asset serving for uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Service health check
app.get('/', (req, res) => {
  res.json({
    status: 'online',
    service: 'AegisGuard Digital Asset Protection System',
    timestamp: new Date().toISOString()
  });
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`AegisGuard API server listening on http://localhost:${PORT}`);
});
