const express = require('express');
const cors = require('cors');
const externalRoute = require('../backend/routes/external');

const app = express();
app.use(cors());

app.use('/api/external-search', externalRoute);
app.use('/', externalRoute);

module.exports = app;
module.exports.config = {
  api: {
    bodyParser: false,
  },
};
