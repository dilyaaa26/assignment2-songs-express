'use strict';

const express = require('express');
const requestId = require('./middleware/requestId');
const logger = require('./middleware/logger');
const songRoutes = require('./routes/song.routes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// 1. Request ID middleware
app.use(requestId);

// 2. Request logger middleware
app.use(logger);

// 3. Built-in JSON body parser
app.use(express.json());

// 4. Info route GET / and resource router at /api/songs
app.route('/')
  .get((req, res) => {
    res.status(200).json({
      name: 'Dilnaz Nurmaganova',
      group: 'SE-2537',
      studentIdLastDigit: 7,
      variant: 7,
      resource: 'Songs',
      endpoints: [
        'GET /',
        'GET /api/songs',
        'GET /api/songs?artist=<value>',
        'GET /api/songs/:id',
        'POST /api/songs',
        'PUT /api/songs/:id',
        'PATCH /api/songs/:id',
        'DELETE /api/songs/:id',
      ],
    });
  })
  .all((req, res) => {
    res.set('Allow', 'GET');
    res.status(405).json({
      error: {
        status: 405,
        message: `Method ${req.method} not allowed`,
      },
    });
  });

app.use('/api/songs', songRoutes);

// 5. Not-found middleware
app.use(notFound);

// 6. Centralized error handler (always last)
app.use(errorHandler);

module.exports = app;
