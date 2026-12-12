'use strict';

const { z } = require('zod');
const { readData, updateData } = require('../services/storage');
const { validate } = require('../utils/validate');
const { newId, newTicketCode } = require('../utils/id');
const { ApiError } = require('../utils/errors');
const { ok, created } = require('../utils/http');

const createSchema = z.object({
  showtimeId: z.string().min(1, 'Не указан сеанс'),
  seats: z
    .array(
      z.object({
        row: z.number().int().min(1),
        number: z.number().int().min(1),
      })
    )
    .min(1, 'Выберите хотя бы одно место')
    .max(20, 'Максимум 20 мест за раз'),
});

function seatKey(seat) {
  return `${seat.row}-${seat.number}`;
}

function decorate(booking, movies, showtimes, halls, users) {
  const showtime = showtimes.find((item) => item.id === booking.showtimeId);
  const movie = movies.find((item) => item.id === (showtime ? showtime.movieId : booking.movieId));
  const hall = halls.find((item) => item.id === (showtime ? showtime.hallId : booking.hallId));
  const user = users.find((item) => item.id === booking.userId);

  return {
    ...booking,
    movieTitle: movie ? movie.title : 'Фильм удалён',
    moviePoster: movie ? movie.poster : '',
    hallName: hall ? hall.name : 'Зал удалён',
    date: showtime ? showtime.date : null,
    time: showtime ? showtime.time : null,
    price: showtime ? showtime.price : null,
    vipPrice: showtime ? showtime.vipPrice : null,
    userName: user ? user.name : 'Удалённый пользователь',
    userEmail: user ? user.email : '',
  };
}

async function buildContext() {
  const [movies, halls, showtimes, users] = await Promise.all([
    readData('movies.json'),
    readData('halls.json'),
    readData('showtimes.json'),
    readData('users.json'),
  ]);
  return { movies, halls, showtimes, users };
}

async function my(ctx) {
  const bookings = (await readData('bookings.json'))
    .filter((item) => item.userId === ctx.user.id)
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

  const { movies, halls, showtimes, users } = await buildContext();
  return ok({ bookings: bookings.map((item) => decorate(item, movies, showtimes, halls, users)) });
}

async function getById(ctx) {
  const bookings = await readData('bookings.json');
  const booking = bookings.find((item) => item.id === ctx.params.id);
  if (!booking) throw new ApiError(404, 'Бронирование не найдено');

  if (booking.userId !== ctx.user.id && ctx.user.role !== 'ADMIN') {
    throw new ApiError(403, 'Нет доступа к этому бронированию');
  }

  const { movies, halls, showtimes, users } = await buildContext();
  return ok({ booking: decorate(booking, movies, showtimes, halls, users) });
}

async function create(ctx) {
  const data = validate(createSchema, ctx.body);

  const requested = data.seats.map((seat) => ({ row: seat.row, number: seat.number }));
  const uniqueKeys = new Set(requested.map(seatKey));
  if (uniqueKeys.size !== requested.length) {
    throw new ApiError(400, 'В запросе есть повторяющиеся места');
  }

  const booking = await updateData('bookings.json', async (bookings) => {
    const [showtimes, halls, seats, movies] = await Promise.all([
      readData('showtimes.json'),
      readData('halls.json'),
      readData('seats.json'),
      readData('movies.json'),
    ]);

    const showtime = showtimes.find((item) => item.id === data.showtimeId);
    if (!showtime) throw new ApiError(404, 'Сеанс не найден');

    const hall = halls.find((item) => item.id === showtime.hallId);
    if (!hall) throw new ApiError(404, 'Зал не найден');

    const movie = movies.find((item) => item.id === showtime.movieId);
    if (!movie) throw new ApiError(404, 'Фильм не найден');

    const hallSeats = seats.filter((seat) => seat.hallId === hall.id);
    const seatIndex = new Map(hallSeats.map((seat) => [seatKey(seat), seat]));

    for (const seat of requested) {
      if (!seatIndex.has(seatKey(seat))) {
        throw new ApiError(400, `Место ${seat.row} ряда, №${seat.number} не существует`);
      }
    }

    const occupied = new Set();
    for (const item of bookings) {
      if (item.showtimeId !== showtime.id || item.status === 'CANCELLED') continue;
      for (const seat of item.seats) occupied.add(seatKey(seat));
    }

    const taken = requested.filter((seat) => occupied.has(seatKey(seat)));
    if (taken.length > 0) {
      throw new ApiError(
        409,
        'Часть мест уже занята. Обновите схему зала и выберите другие места.',
        { taken: taken.map((seat) => ({ row: seat.row, number: seat.number })) }
      );
    }

    const totalPrice = requested.reduce((sum, seat) => {
      const record = seatIndex.get(seatKey(seat));
      return sum + (record.isVip ? showtime.vipPrice : showtime.price);
    }, 0);

    const record = {
      id: newId(),
      code: newTicketCode(),
      userId: ctx.user.id,
      showtimeId: showtime.id,
      movieId: movie.id,
      hallId: hall.id,
      seats: requested.sort((a, b) => a.row - b.row || a.number - b.number),
      totalPrice,
      status: 'CONFIRMED',
      createdAt: new Date().toISOString(),
    };

    bookings.push(record);
    return record;
  });

  const { movies, halls, showtimes, users } = await buildContext();
  return created({ booking: decorate(booking, movies, showtimes, halls, users) });
}

async function cancel(ctx) {
  const bookings = await readData('bookings.json');
  const booking = bookings.find((item) => item.id === ctx.params.id);
  if (!booking) throw new ApiError(404, 'Бронирование не найдено');
  if (booking.userId !== ctx.user.id) throw new ApiError(403, 'Нет доступа к этому бронированию');
  if (booking.status !== 'CONFIRMED') throw new ApiError(409, 'Это бронирование уже отменено');

  const updated = await updateData('bookings.json', (items) => {
    const index = items.findIndex((item) => item.id === ctx.params.id);
    items[index] = { ...items[index], status: 'CANCELLED', cancelledAt: new Date().toISOString() };
    return items[index];
  });

  const { movies, halls, showtimes, users } = await buildContext();
  return ok({ booking: decorate(updated, movies, showtimes, halls, users) });
}

module.exports = { my, getById, create, cancel };
