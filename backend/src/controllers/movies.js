'use strict';

const { z } = require('zod');
const { readData, updateData } = require('../services/storage');
const { validate } = require('../utils/validate');
const { newId } = require('../utils/id');
const { ApiError } = require('../utils/errors');
const { ok, created } = require('../utils/http');

const movieSchema = z.object({
  title: z.string().trim().min(1, 'Укажите название').max(150),
  description: z.string().trim().min(1, 'Укажите описание').max(3000),
  genres: z.array(z.string().trim().min(1).max(40)).min(1, 'Укажите хотя бы один жанр').max(6),
  duration: z.number().int().min(1, 'Минимальная продолжительность — 1 минута').max(600),
  ageRating: z.string().trim().regex(/^\d{1,2}\+$/, 'Формат возраста: 6+, 12+, 16+, 18+'),
  rating: z.number().min(0).max(10),
  poster: z.string().trim().max(500).default(''),
  director: z.string().trim().min(1, 'Укажите режиссёра').max(120),
  cast: z.array(z.string().trim().min(1).max(80)).min(1, 'Укажите актёров').max(20),
  releaseDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата должна быть в формате ГГГГ-ММ-ДД'),
});

function bookingsCountMap(bookings) {
  const map = new Map();
  for (const booking of bookings) {
    if (booking.status === 'CANCELLED') continue;
    map.set(booking.movieId, (map.get(booking.movieId) || 0) + 1);
  }
  return map;
}

function decorate(movie, counts) {
  return { ...movie, bookingsCount: counts.get(movie.id) || 0 };
}

async function list(ctx) {
  const [movies, bookings] = await Promise.all([readData('movies.json'), readData('bookings.json')]);
  const counts = bookingsCountMap(bookings);

  const search = (ctx.query.search || '').trim().toLowerCase();
  const genre = (ctx.query.genre || '').trim().toLowerCase();

  let result = movies.map((movie) => decorate(movie, counts));

  if (search) {
    result = result.filter((movie) => {
      const haystack = [movie.title, movie.director, ...(movie.cast || [])].join(' ').toLowerCase();
      return haystack.includes(search);
    });
  }

  if (genre) {
    result = result.filter((movie) =>
      (movie.genres || []).some((item) => item.toLowerCase() === genre)
    );
  }

  result.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

  return ok({ movies: result });
}

async function getById(ctx) {
  const [movies, bookings] = await Promise.all([readData('movies.json'), readData('bookings.json')]);
  const movie = movies.find((item) => item.id === ctx.params.id);
  if (!movie) throw new ApiError(404, 'Фильм не найден');

  return ok({ movie: decorate(movie, bookingsCountMap(bookings)) });
}

async function create(ctx) {
  const data = validate(movieSchema, ctx.body);
  const now = new Date().toISOString();

  const movie = await updateData('movies.json', (movies) => {
    const record = { id: newId(), ...data, createdAt: now, updatedAt: now };
    movies.push(record);
    return record;
  });

  return created({ movie });
}

async function update(ctx) {
  const data = validate(movieSchema, ctx.body);

  const movie = await updateData('movies.json', (movies) => {
    const index = movies.findIndex((item) => item.id === ctx.params.id);
    if (index === -1) throw new ApiError(404, 'Фильм не найден');
    movies[index] = { ...movies[index], ...data, updatedAt: new Date().toISOString() };
    return movies[index];
  });

  return ok({ movie });
}

async function remove(ctx) {
  const [movies, showtimes, bookings] = await Promise.all([
    readData('movies.json'),
    readData('showtimes.json'),
    readData('bookings.json'),
  ]);

  const movie = movies.find((item) => item.id === ctx.params.id);
  if (!movie) throw new ApiError(404, 'Фильм не найден');

  const showtimeIds = new Set(
    showtimes.filter((item) => item.movieId === movie.id).map((item) => item.id)
  );
  const hasActiveBookings = bookings.some(
    (item) => showtimeIds.has(item.showtimeId) && item.status !== 'CANCELLED'
  );
  if (hasActiveBookings) {
    throw new ApiError(409, 'Нельзя удалить фильм: по нему есть активные бронирования');
  }

  await updateData('movies.json', (items) => items.filter((item) => item.id !== movie.id));
  await updateData('showtimes.json', (items) => items.filter((item) => item.movieId !== movie.id));
  await updateData('bookings.json', (items) => items.filter((item) => !showtimeIds.has(item.showtimeId)));
  await updateData('favorites.json', (items) => items.filter((item) => item.movieId !== movie.id));
  await updateData('reviews.json', (items) => items.filter((item) => item.movieId !== movie.id));

  return ok({ success: true });
}

module.exports = { list, getById, create, update, remove };
