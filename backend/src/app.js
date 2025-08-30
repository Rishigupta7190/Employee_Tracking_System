// backend/src/app.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const authRoutes = require('./routes/auth');
const hrRoutes = require('./routes/hr');

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*' , credentials: true }));
app.use(express.json());

// routes
app.use('/api/auth', authRoutes);
app.use('/api/hr', hrRoutes);

// swagger and error handlers could be added here

module.exports = app;
