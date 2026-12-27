'use strict';

const express = require('express');
const songController = require('../controllers/song.controller');
const SongModel = require('../models/song.model');
const validate = require('../middleware/validate');

const router = express.Router();

const methodNotAllowed = (allow) => (req, res) => {
  res.set('Allow', allow);
  res.status(405).json({
    error: {
      status: 405,
      message: `Method ${req.method} not allowed`,
    },
  });
};

router
  .route('/')
  .get(songController.getAllSongs)
  .post(validate(SongModel.validate, { isPartial: false }), songController.createSong)
  .all(methodNotAllowed('GET, POST'));

router
  .route('/:id')
  .get(songController.getSongById)
  .put(validate(SongModel.validate, { isPartial: false }), songController.replaceSong)
  .patch(validate(SongModel.validate, { isPartial: true }), songController.patchSong)
  .delete(songController.deleteSong)
  .all(methodNotAllowed('GET, PUT, PATCH, DELETE'));

module.exports = router;
