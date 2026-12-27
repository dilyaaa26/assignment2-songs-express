'use strict';

const fs = require('fs/promises');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'songs.json');

async function ensureFileExists() {
  try {
    await fs.access(DATA_FILE);
  } catch {
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DATA_FILE, '[]', 'utf8');
  }
}

async function readAll() {
  await ensureFileExists();
  const content = await fs.readFile(DATA_FILE, 'utf8');
  return JSON.parse(content);
}

async function writeAll(records) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DATA_FILE, JSON.stringify(records, null, 2), 'utf8');
}

function validate(data, { isPartial = false } = {}) {
  const errors = [];
  const cleanData = {};

  // title: non-empty string (required on POST/PUT)
  if (Object.prototype.hasOwnProperty.call(data, 'title')) {
    if (typeof data.title !== 'string' || data.title.trim().length === 0) {
      errors.push('title must be a non-empty string');
    } else {
      cleanData.title = data.title.trim();
    }
  } else if (!isPartial) {
    errors.push('title is required');
  }

  // artist: non-empty string (required on POST/PUT)
  if (Object.prototype.hasOwnProperty.call(data, 'artist')) {
    if (typeof data.artist !== 'string' || data.artist.trim().length === 0) {
      errors.push('artist must be a non-empty string');
    } else {
      cleanData.artist = data.artist.trim();
    }
  } else if (!isPartial) {
    errors.push('artist is required');
  }

  // genre: non-empty string (required on POST/PUT)
  if (Object.prototype.hasOwnProperty.call(data, 'genre')) {
    if (typeof data.genre !== 'string' || data.genre.trim().length === 0) {
      errors.push('genre must be a non-empty string');
    } else {
      cleanData.genre = data.genre.trim();
    }
  } else if (!isPartial) {
    errors.push('genre is required');
  }

  // durationSec: positive integer (required on POST/PUT)
  if (Object.prototype.hasOwnProperty.call(data, 'durationSec')) {
    if (
      typeof data.durationSec !== 'number' ||
      !Number.isInteger(data.durationSec) ||
      data.durationSec <= 0
    ) {
      errors.push('durationSec must be a positive integer');
    } else {
      cleanData.durationSec = data.durationSec;
    }
  } else if (!isPartial) {
    errors.push('durationSec is required');
  }

  return { errors, cleanData };
}

async function findAll(artistFilter) {
  const songs = await readAll();

  if (typeof artistFilter === 'string' && artistFilter.trim() !== '') {
    const target = artistFilter.trim().toLowerCase();
    return songs.filter(
      (song) => typeof song.artist === 'string' && song.artist.toLowerCase() === target
    );
  }

  return songs;
}

async function findById(id) {
  const songs = await readAll();
  return songs.find((item) => item.id === id) || null;
}

async function create(data) {
  const songs = await readAll();
  const now = new Date().toISOString();
  const newSong = {
    id: crypto.randomUUID(),
    ...data,
    createdAt: now,
    updatedAt: now,
  };

  songs.push(newSong);
  await writeAll(songs);
  return newSong;
}

async function replace(id, data) {
  const songs = await readAll();
  const index = songs.findIndex((item) => item.id === id);

  if (index === -1) {
    return null;
  }

  const updatedSong = {
    id: songs[index].id,
    ...data,
    createdAt: songs[index].createdAt,
    updatedAt: new Date().toISOString(),
  };

  songs[index] = updatedSong;
  await writeAll(songs);
  return updatedSong;
}

async function update(id, data) {
  const songs = await readAll();
  const index = songs.findIndex((item) => item.id === id);

  if (index === -1) {
    return null;
  }

  const updatedSong = {
    ...songs[index],
    ...data,
    id: songs[index].id,
    createdAt: songs[index].createdAt,
    updatedAt: new Date().toISOString(),
  };

  songs[index] = updatedSong;
  await writeAll(songs);
  return updatedSong;
}

async function remove(id) {
  const songs = await readAll();
  const index = songs.findIndex((item) => item.id === id);

  if (index === -1) {
    return false;
  }

  songs.splice(index, 1);
  await writeAll(songs);
  return true;
}

module.exports = {
  validate,
  findAll,
  findById,
  create,
  replace,
  update,
  remove,
};
