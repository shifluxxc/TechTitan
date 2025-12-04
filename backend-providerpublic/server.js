const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const providerRoutes = require('./routes/provider');
const publicRoutes = require('./routes/public');

const app = express();

app.use(
  cors({
    origin: process.env.CORS_ORIGIN_PROVIDER || 'http://localhost:5174',
    credentials: true,
  })
);
app.use(express.json());

app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'backend-providerpublic' });
});

app.use('/provider', providerRoutes);
app.use('/public', publicRoutes);

const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/healthcare_portal';

mongoose
  .connect(mongoUri, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => {
    const port = process.env.PROVIDER_PORT || 5001;
    app.listen(port, () => {
      // eslint-disable-next-line no-console
      console.log(`backend-providerpublic listening on port ${port}`);
    });
  })
  .catch((err) => {
    // eslint-disable-next-line no-console
    console.error('Failed to connect to MongoDB (provider backend)', err);
    process.exit(1);
  });

module.exports = app;


