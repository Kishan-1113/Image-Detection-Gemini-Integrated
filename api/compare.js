const express = require('express');
const cors = require('cors');
const compareRoute = require('../backend/routes/compare');

const app = express();
app.use(cors());

app.use('/api/compare', compareRoute);
app.use('/', compareRoute);

module.exports = app;
module.exports.config = {
  api: {
    bodyParser: false,
  },
};
