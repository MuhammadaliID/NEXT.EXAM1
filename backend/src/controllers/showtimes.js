'use strict';

const { z } = require('zod');
const { readData, updateData } = require('../services/storage');
const { validate } = require('../utils/validate');
const { newId } = require('../utils/id');
const { ApiError } = require('../utils/errors');
const { ok, created } = require('../utils/http');

const showtimeSchema = z.object({
  movieId: z.string().min(1, 'Выберите фильм'),
  hallId: z.string().min(1, 'Выберите зал'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Дата должна быть в формате ГГГГ-ММ-ДД'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Время должно быть в формате ЧЧ:ММ'),
  price: z.number().min(1, 'Цена должна быть больше 0').max(100000),
  vipPrice: z.number().min(1, 'Цена VIP должна быть больше 0').max(100000),
});

const priceOnlySchema = showtimeSchema.pick({ price: true, vipPrice: true });

function toMinutes(time) {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function intervalsOverlap(startA, durationA, startB, durationB) {
  const a1 = toMinutes(startA);
  const a2 = a1 + durationA;
  const b1 = toMinutes(startB);
  const b2 = b1 + durationB;
  return a1 < b2 && b1 < a2;
}

async function assertNoConflict({ id, hallId, date, time, duration, movies, showtimes }) {
  for (const item of showtimes) {
    if (item.id === id) continue;
    if (item.hallId !== hallId || item.date !== date) continue;
    const other = movies.find((movie) => movie.id === item.movieId);
    const otherDuration = other ? other.duration : 120;
    if (intervalsOverlap(time, duration, item.time, otherDuration)) {
      throw new ApiError(409, `В этом зале уже есть сеанс с ${item.time} до ${formatEnd(item.time, otherDuration)}`);
    }
  }
}

function formatEnd(time, duration) {
  const total = toMinutes(time) + duration;
  const hours = Math.floor(total / 60) % 24;
  const minutes = total % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

async function buildContext() {
  const [movies, halls, seats, showtimes, bookings] = await Promise.all([
    readData('movies.json'),
    readData('halls.json'),
    readData('seats.json'),
    readData('showtimes.json'),
    readData('bookings.json'),
  ]);
  return { movies, halls, seats, showtimes, bookings };
}

function occupiedSeatsFor(showtimeId, bookings) {
  const occupied = new Set();
  for (const booking of bookings) {
    if (booking.showtimeId !== showtimeId || booking.status === 'CANCELLED') continue;
    for (const seat of booking.seats) occupied.add(`${seat.row}-${seat.number}`);
  }
  return occupied;
}

function decorateShowtime(item, movies, halls) {
  const movie = movies.find((entry) => entry.id === item.movieId);
  const hall = halls.find((entry) => entry.id === item.hallId);
  return {
    ...item,
    movieTitle: movie ? movie.title : 'Фильм удалён',
    moviePoster: movie ? movie.poster : '',
    movieDuration: movie ? movie.duration : 0,
    movieRating: movie ? movie.rating : 0,
    ageRating: movie ? movie.ageRating : '',
    hallName: hall ? hall.name : 'Зал удалён',
  };
}

async function list(ctx) {
  const { movies, halls, showtimes, bookings } = await buildContext();

  let result = showtimes.map((item) => decorateShowtime(item, movies, halls));

  if (ctx.query.movieId) result = result.filter((item) => item.movieId === ctx.query.movieId);
  if (ctx.query.hallId) result = result.filter((item) => item.hallId === ctx.query.hallId);
  if (ctx.query.date) result = result.filter((item) => item.date === ctx.query.date);

  result.sort((a, b) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`));

  return ok({ showtimes: result });
}

async function getById(ctx) {
  const { movies, halls, seats, showtimes, bookings } = await buildContext();

  const showtime = showtimes.find((item) => item.id === ctx.params.id);
  if (!showtime) throw new ApiError(404, 'Сеанс не найден');

  const occupied = occupiedSeatsFor(showtime.id, bookings);
  const hallSeats = seats
    .filter((seat) => seat.hallId === showtime.hallId)
    .map((seat) => ({
      row: seat.row,
      number: seat.number,
      isVip: seat.isVip,
      occupied: occupied.has(`${seat.row}-${seat.number}`),
    }));

  return ok({
    showtime: decorateShowtime(showtime, movies, halls),
    seats: hallSeats,
  });
}

async function create(ctx) {
  const data = validate(showtimeSchema, ctx.body);

  const { movies, halls, showtimes } = await buildContext();
  const movie = movies.find((item) => item.id === data.movieId);
  if (!movie) throw new ApiError(404, 'Фильм не найден');
  const hall = halls.find((item) => item.id === data.hallId);
  if (!hall) throw new ApiError(404, 'Зал не найден');

  await assertNoConflict({ id: null, ...data, duration: movie.duration, movies, showtimes });

  const showtime = await updateData('showtimes.json', (items) => {
    const record = { id: newId(), ...data, createdAt: new Date().toISOString() };
    items.push(record);
    return record;
  });

  return created({ showtime });
}

async function update(ctx) {
  const current = (await readData('showtimes.json')).find((item) => item.id === ctx.params.id);
  if (!current) throw new ApiError(404, 'Сеанс не найден');

  const [bookings, movies, halls, showtimes] = await Promise.all([
    readData('bookings.json'),
    readData('movies.json'),
    readData('halls.json'),
    readData('showtimes.json'),
  ]);

  const activeBookings = bookings.some(
    (item) => item.showtimeId === current.id && item.status !== 'CANCELLED'
  );

  let data;
  if (activeBookings) {
    data = validate(priceOnlySchema, ctx.body);
    if (ctx.body.movieId || ctx.body.hallId || ctx.body.date || ctx.body.time) {
      const locked =
        (ctx.body.movieId && ctx.body.movieId !== current.movieId) ||
        (ctx.body.hallId && ctx.body.hallId !== current.hallId) ||
        (ctx.body.date && ctx.body.date !== current.date) ||
        (ctx.body.time && ctx.body.time !== current.time);
      if (locked) {
        throw new ApiError(409, 'Нельзя изменить фильм, зал, дату или время: по сеансу есть активные бронирования');
      }
    }
  } else {
    data = validate(showtimeSchema, ctx.body);
    const movie = movies.find((item) => item.id === data.movieId);
    if (!movie) throw new ApiError(404, 'Фильм не найден');
    const hall = halls.find((item) => item.id === data.hallId);
    if (!hall) throw new ApiError(404, 'Зал не найден');
    await assertNoConflict({ id: current.id, ...data, duration: movie.duration, movies, showtimes });
  }

  const showtime = await updateData('showtimes.json', (items) => {
    const index = items.findIndex((item) => item.id === ctx.params.id);
    items[index] = { ...items[index], ...data, updatedAt: new Date().toISOString() };
    return items[index];
  });

  return ok({ showtime });
}

async function remove(ctx) {
  const [showtimes, bookings] = await Promise.all([
    readData('showtimes.json'),
    readData('bookings.json'),
  ]);

  const showtime = showtimes.find((item) => item.id === ctx.params.id);
  if (!showtime) throw new ApiError(404, 'Сеанс не найден');

  const hasActive = bookings.some(
    (item) => item.showtimeId === showtime.id && item.status !== 'CANCELLED'
  );
  if (hasActive) throw new ApiError(409, 'Нельзя удалить сеанс: по нему есть активные бронирования');

  await updateData('showtimes.json', (items) => items.filter((item) => item.id !== showtime.id));
  await updateData('bookings.json', (items) => items.filter((item) => item.showtimeId !== showtime.id));

  return ok({ success: true });
}

module.exports = { list, getById, create, update, remove };
