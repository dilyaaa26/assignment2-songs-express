'use strict';

const SongModel = require('../models/song.model');

async function getAllSongs(req, res) {
  const { artist } = req.query;
  const songs = await SongModel.findAll(artist);
  res.status(200).json({ count: songs.length, data: songs });
}

async function getSongById(req, res) {
  const song = await SongModel.findById(req.params.id);

  if (!song) {
    return res.status(404).json({
      error: {
        status: 404,
        message: 'Song not found',
      },
    });
  }

  res.status(200).json({ data: song });
}

async function createSong(req, res) {
  const newSong = await SongModel.create(req.validatedBody);
  res.set('Location', `/api/songs/${newSong.id}`);
  res.status(201).json({ data: newSong });
}

async function replaceSong(req, res) {
  const updatedSong = await SongModel.replace(req.params.id, req.validatedBody);

  if (!updatedSong) {
    return res.status(404).json({
      error: {
        status: 404,
        message: 'Song not found',
      },
    });
  }

  res.status(200).json({ data: updatedSong });
}

async function patchSong(req, res) {
  const updatedSong = await SongModel.update(req.params.id, req.validatedBody);

  if (!updatedSong) {
    return res.status(404).json({
      error: {
        status: 404,
        message: 'Song not found',
      },
    });
  }

  res.status(200).json({ data: updatedSong });
}

async function deleteSong(req, res) {
  const deleted = await SongModel.remove(req.params.id);

  if (!deleted) {
    return res.status(404).json({
      error: {
        status: 404,
        message: 'Song not found',
      },
    });
  }

  res.status(204).end();
}

module.exports = {
  getAllSongs,
  getSongById,
  createSong,
  replaceSong,
  patchSong,
  deleteSong,
};
