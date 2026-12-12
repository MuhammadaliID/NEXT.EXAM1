'use strict';

const { readData, updateData } = require('../services/storage');
const { newId } = require('../utils/id');
const { ApiError } = require('../utils/errors');
const { ok, created } = require('../utils/http');

async function list(ctx) {
  const [favorites, movies] = await Promise.all([
    readData('favorites.json'),
    readData('movies.json'),
  ]);

  const result = favorites
    .filter((item) => item.userId === ctx.user.id)
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .map((item) => {
      const movie = movies.find((entry) => entry.id === item.movieId);
      return movie ? { ...item, movie } : null;
    })
    .filter(Boolean);

  return ok({ favorites: result });
}

async function add(ctx) {
  const movieId = ctx.params.movieId;
  const movies = await readData('movies.json');
  if (!movies.some((item) => item.id === movieId)) {
    throw new ApiError(404, 'Фильм не найден');
  }

  const favorite = await updateData('favorites.json', (items) => {
    const existing = items.find(
      (item) => item.userId === ctx.user.id && item.movieId === movieId
    );
    if (existing) throw new ApiError(409, 'Фильм уже в избранном');
    const record = { id: newId(), userId: ctx.user.id, movieId, createdAt: new Date().toISOString() };
    items.push(record);
    return record;
  });

  return created({ favorite });
}

async function remove(ctx) {
  const movieId = ctx.params.movieId;

  const removed = await updateData('favorites.json', (items) => {
    const index = items.findIndex(
      (item) => item.userId === ctx.user.id && item.movieId === movieId
    );
    if (index === -1) throw new ApiError(404, 'Фильм не найден в избранном');
    return items.splice(index, 1)[0];
  });

  return ok({ favorite: removed });
}

module.exports = { list, add, remove };
