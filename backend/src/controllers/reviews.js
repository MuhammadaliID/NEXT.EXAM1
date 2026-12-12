'use strict';

const { z } = require('zod');
const { readData, updateData } = require('../services/storage');
const { validate } = require('../utils/validate');
const { newId } = require('../utils/id');
const { ApiError } = require('../utils/errors');
const { ok, created } = require('../utils/http');

const reviewSchema = z.object({
  movieId: z.string().min(1, 'Не указан фильм'),
  rating: z.number().int().min(1, 'Минимальная оценка — 1').max(10, 'Максимальная оценка — 10'),
  text: z.string().trim().min(3, 'Отзыв слишком короткий').max(1000),
});

function decorate(review, users) {
  const user = users.find((item) => item.id === review.userId);
  return {
    ...review,
    userName: user ? user.name : 'Удалённый пользователь',
  };
}

async function listByMovie(ctx) {
  const [reviews, users] = await Promise.all([readData('reviews.json'), readData('users.json')]);

  const result = reviews
    .filter((item) => item.movieId === ctx.params.id)
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));

  return ok({ reviews: result.map((item) => decorate(item, users)) });
}

async function create(ctx) {
  const data = validate(reviewSchema, ctx.body);

  const movies = await readData('movies.json');
  if (!movies.some((item) => item.id === data.movieId)) {
    throw new ApiError(404, 'Фильм не найден');
  }

  const review = await updateData('reviews.json', (items) => {
    const index = items.findIndex(
      (item) => item.movieId === data.movieId && item.userId === ctx.user.id
    );
    const record = {
      id: index === -1 ? newId() : items[index].id,
      movieId: data.movieId,
      userId: ctx.user.id,
      rating: data.rating,
      text: data.text,
      createdAt: index === -1 ? new Date().toISOString() : items[index].createdAt,
      updatedAt: new Date().toISOString(),
    };
    if (index === -1) items.push(record);
    else items[index] = record;
    return record;
  });

  const users = await readData('users.json');
  return created({ review: decorate(review, users) });
}

module.exports = { listByMovie, create };
