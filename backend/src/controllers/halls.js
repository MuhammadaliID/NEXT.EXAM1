'use strict';

const { z } = require('zod');
const { readData, updateData } = require('../services/storage');
const { validate } = require('../utils/validate');
const { newId } = require('../utils/id');
const { ApiError } = require('../utils/errors');
const { ok, created } = require('../utils/http');

const hallSchema = z.object({
  name: z.string().trim().min(1, 'Укажите название зала').max(60),
  rows: z.number().int().min(1, 'Минимум 1 ряд').max(30),
  seatsPerRow: z.number().int().min(1, 'Минимум 1 место').max(40),
  vipRows: z.array(z.number().int().min(1).max(30)).max(30).default([]),
});

function buildSeats(hall) {
  const seats = [];
  for (let row = 1; row <= hall.rows; row += 1) {
    for (let number = 1; number <= hall.seatsPerRow; number += 1) {
      seats.push({
        id: `${hall.id}-r${row}-s${number}`,
        hallId: hall.id,
        row,
        number,
        isVip: hall.vipRows.includes(row),
      });
    }
  }
  return seats;
}

async function hasActiveBookings(hallId) {
  const [showtimes, bookings] = await Promise.all([
    readData('showtimes.json'),
    readData('bookings.json'),
  ]);
  const ids = new Set(showtimes.filter((item) => item.hallId === hallId).map((item) => item.id));
  return bookings.some((item) => ids.has(item.showtimeId) && item.status !== 'CANCELLED');
}

async function list(ctx) {
  const [halls, seats] = await Promise.all([readData('halls.json'), readData('seats.json')]);
  const result = halls.map((hall) => ({
    ...hall,
    seats: seats.filter((seat) => seat.hallId === hall.id),
  }));
  return ok({ halls: result });
}

async function create(ctx) {
  const data = validate(hallSchema, ctx.body);

  const hall = await updateData('halls.json', (halls) => {
    if (halls.some((item) => item.name.toLowerCase() === data.name.toLowerCase())) {
      throw new ApiError(409, 'Зал с таким названием уже существует');
    }
    const record = { id: newId(), ...data, createdAt: new Date().toISOString() };
    halls.push(record);
    return record;
  });

  await updateData('seats.json', (seats) => [...seats, ...buildSeats(hall)]);

  return created({ hall });
}

async function update(ctx) {
  const data = validate(hallSchema, ctx.body);

  const existing = (await readData('halls.json')).find((item) => item.id === ctx.params.id);
  if (!existing) throw new ApiError(404, 'Зал не найден');

  const structureChanged =
    existing.rows !== data.rows ||
    existing.seatsPerRow !== data.seatsPerRow ||
    existing.vipRows.join(',') !== data.vipRows.join(',');

  if (structureChanged && (await hasActiveBookings(existing.id))) {
    throw new ApiError(409, 'Нельзя изменить схему зала: по нему есть активные бронирования');
  }

  const hall = await updateData('halls.json', (halls) => {
    const index = halls.findIndex((item) => item.id === ctx.params.id);
    halls[index] = { ...halls[index], ...data, updatedAt: new Date().toISOString() };
    return halls[index];
  });

  if (structureChanged) {
    await updateData('seats.json', (seats) => [
      ...seats.filter((seat) => seat.hallId !== hall.id),
      ...buildSeats(hall),
    ]);
  }

  return ok({ hall });
}

async function remove(ctx) {
  const [halls, showtimes, bookings] = await Promise.all([
    readData('halls.json'),
    readData('showtimes.json'),
    readData('bookings.json'),
  ]);

  const hall = halls.find((item) => item.id === ctx.params.id);
  if (!hall) throw new ApiError(404, 'Зал не найден');

  const showtimeIds = new Set(showtimes.filter((item) => item.hallId === hall.id).map((item) => item.id));
  const related = bookings.some((item) => showtimeIds.has(item.showtimeId));
  if (related) throw new ApiError(409, 'Нельзя удалить зал: по нему есть бронирования');

  await updateData('halls.json', (items) => items.filter((item) => item.id !== hall.id));
  await updateData('seats.json', (items) => items.filter((item) => item.hallId !== hall.id));
  await updateData('showtimes.json', (items) => items.filter((item) => item.hallId !== hall.id));

  return ok({ success: true });
}

module.exports = { list, create, update, remove };
