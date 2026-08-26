const express = require('express');
const cors = require('cors');
const analyzeRoute = require('../backend/routes/analyze');

const app = express();
app.use(cors());

app.use('/api/analyze', analyzeRoute);
app.use('/', analyzeRoute);

module.exports = app;
module.exports.config = {
  api: {
    bodyParser: false,
  },
};
