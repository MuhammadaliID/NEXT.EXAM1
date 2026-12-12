'use strict';

const { ApiError } = require('./errors');

function validate(schema, data) {
  const result = schema.safeParse(data);
  if (result.success) return result.data;

  const details = {};
  for (const issue of result.error.issues) {
    const key = issue.path.join('.') || '_';
    if (!details[key]) details[key] = issue.message;
  }
  throw new ApiError(400, 'Ошибка валидации данных', details);
}

module.exports = { validate };
