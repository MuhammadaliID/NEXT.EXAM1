'use strict';

const { z } = require('zod');
const { readData, updateData } = require('../services/storage');
const { validate } = require('../utils/validate');
const { publicUser } = require('../utils/sanitize');
const { ApiError } = require('../utils/errors');
const { ok } = require('../utils/http');

const blockSchema = z.object({
  blocked: z.boolean(),
});

function decorateBooking(booking, ctxData) {
  const { movies, halls, showtimes, users } = ctxData;
  const showtime = showtimes.find((item) => item.id === booking.showtimeId);
  const movie = movies.find((item) => item.id === (showtime ? showtime.movieId : booking.movieId));
  const hall = halls.find((item) => item.id === (showtime ? showtime.hallId : booking.hallId));
  const user = users.find((item) => item.id === booking.userId);

  return {
    ...booking,
    movieTitle: movie ? movie.title : 'Фильм удалён',
    hallName: hall ? hall.name : 'Зал удалён',
    date: showtime ? showtime.date : null,
    time: showtime ? showtime.time : null,
    userName: user ? user.name : 'Удалённый пользователь',
    userEmail: user ? user.email : '',
  };
}

async function loadAll() {
  const [movies, users, bookings, halls, showtimes] = await Promise.all([
    readData('movies.json'),
    readData('users.json'),
    readData('bookings.json'),
    readData('halls.json'),
    readData('showtimes.json'),
  ]);
  return { movies, users, bookings, halls, showtimes };
}

function formatDay(iso) {
  const date = new Date(iso);
  return `${String(date.getDate()).padStart(2, '0')}.${String(date.getMonth() + 1).padStart(2, '0')}`;
}

async function statistics() {
  const { movies, users, bookings, halls, showtimes } = await loadAll();

  const active = bookings.filter((item) => item.status !== 'CANCELLED');
  const revenue = active.reduce((sum, item) => sum + item.totalPrice, 0);

  const popularMap = new Map();
  for (const booking of active) {
    popularMap.set(booking.movieId, (popularMap.get(booking.movieId) || 0) + 1);
  }
  const popularMovies = [...popularMap.entries()]
    .map(([movieId, count]) => {
      const movie = movies.find((item) => item.id === movieId);
      return movie
        ? { id: movie.id, title: movie.title, poster: movie.poster, bookings: count }
        : null;
    })
    .filter(Boolean)
    .sort((a, b) => b.bookings - a.bookings)
    .slice(0, 6);

  const recentBookings = [...bookings]
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .slice(0, 10)
    .map((item) => decorateBooking(item, { movies, users, halls: [], showtimes }));

  const days = [];
  const dayMap = new Map();
  for (let i = 13; i >= 0; i -= 1) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
    const label = formatDay(date.toISOString());
    dayMap.set(key, 0);
    days.push({ key, label, total: 0 });
  }
  for (const booking of active) {
    const day = (booking.createdAt || '').slice(0, 10);
    if (dayMap.has(day)) dayMap.set(day, dayMap.get(day) + booking.totalPrice);
  }
  for (const entry of days) entry.total = dayMap.get(entry.key);

  const byStatus = { CONFIRMED: 0, CANCELLED: 0, COMPLETED: 0 };
  for (const booking of bookings) {
    byStatus[booking.status] = (byStatus[booking.status] || 0) + 1;
  }

  return ok({
    statistics: {
      totalMovies: movies.length,
      totalUsers: users.length,
      totalBookings: bookings.length,
      activeBookings: active.length,
      totalRevenue: revenue,
      totalShowtimes: showtimes.length,
      popularMovies,
      recentBookings,
      salesByDay: days.map(({ label, total }) => ({ label, total })),
      bookingsByStatus: Object.entries(byStatus).map(([status, count]) => ({ status, count })),
    },
  });
}

async function users(ctx) {
  const [allUsers, bookings] = await Promise.all([
    readData('users.json'),
    readData('bookings.json'),
  ]);

  const search = (ctx.query.search || '').trim().toLowerCase();
  const countMap = new Map();
  for (const booking of bookings) {
    if (booking.status === 'CANCELLED') continue;
    countMap.set(booking.userId, (countMap.get(booking.userId) || 0) + 1);
  }

  let result = allUsers.map((user) => ({
    ...publicUser(user),
    bookingsCount: countMap.get(user.id) || 0,
  }));

  if (search) {
    result = result.filter(
      (user) =>
        user.name.toLowerCase().includes(search) || user.email.toLowerCase().includes(search)
    );
  }

  result.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

  return ok({ users: result });
}

async function userById(ctx) {
  const [allUsers, bookings] = await Promise.all([
    readData('users.json'),
    readData('bookings.json'),
  ]);

  const user = allUsers.find((item) => item.id === ctx.params.id);
  if (!user) throw new ApiError(404, 'Пользователь не найден');

  const { movies, halls, showtimes } = await loadAll();
  const history = bookings
    .filter((item) => item.userId === user.id)
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''))
    .map((item) => decorateBooking(item, { movies, users: allUsers, halls, showtimes }));

  return ok({ user: publicUser(user), bookings: history });
}

async function blockUser(ctx) {
  const data = validate(blockSchema, ctx.body);

  if (data.blocked && ctx.params.id === ctx.user.id) {
    throw new ApiError(400, 'Нельзя заблокировать собственный аккаунт');
  }

  const user = await updateData('users.json', (items) => {
    const index = items.findIndex((item) => item.id === ctx.params.id);
    if (index === -1) throw new ApiError(404, 'Пользователь не найден');
    items[index] = { ...items[index], blocked: data.blocked };
    return items[index];
  });

  return ok({ user: publicUser(user) });
}

async function allBookings(ctx) {
  const data = await loadAll();

  const status = (ctx.query.status || '').trim().toUpperCase();
  const search = (ctx.query.search || '').trim().toLowerCase();

  let result = [...data.bookings].map((item) => decorateBooking(item, data));

  if (status) result = result.filter((item) => item.status === status);
  if (search) {
    result = result.filter((item) =>
      [item.userName, item.userEmail, item.movieTitle, item.code]
        .join(' ')
        .toLowerCase()
        .includes(search)
    );
  }

  result.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

  return ok({ bookings: result });
}

async function updateBookingStatus(ctx) {
  const data = validate(
    z.object({ status: z.enum(['CONFIRMED', 'CANCELLED', 'COMPLETED']) }),
    ctx.body
  );

  const booking = await updateData('bookings.json', (items) => {
    const index = items.findIndex((item) => item.id === ctx.params.id);
    if (index === -1) throw new ApiError(404, 'Бронирование не найдено');
    items[index] = { ...items[index], status: data.status, updatedAt: new Date().toISOString() };
    return items[index];
  });

  return ok({ booking });
}

module.exports = { statistics, users, userById, blockUser, allBookings, updateBookingStatus };
