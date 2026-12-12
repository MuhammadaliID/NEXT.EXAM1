'use strict';

const fs = require('fs/promises');
const path = require('path');
const { randomBytes } = require('crypto');
const { z } = require('zod');
const { config } = require('../config/env');
const { validate } = require('../utils/validate');
const { ApiError } = require('../utils/errors');
const { created } = require('../utils/http');

const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');

const EXTENSIONS = ['jpg', 'jpeg', 'png', 'webp', 'gif'];

const uploadSchema = z.object({
  filename: z.string().min(1, 'Не указано имя файла').max(200),
  data: z.string().min(1, 'Не переданы данные изображения'),
});

function looksLikeImage(buffer, ext) {
  if (ext === 'png') return buffer.length > 8 && buffer[0] === 0x89 && buffer[1] === 0x50;
  if (ext === 'jpg' || ext === 'jpeg') return buffer.length > 3 && buffer[0] === 0xff && buffer[1] === 0xd8;
  if (ext === 'gif') return buffer.length > 4 && buffer.toString('ascii', 0, 3) === 'GIF';
  if (ext === 'webp') return buffer.length > 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';
  return false;
}

async function upload(ctx) {
  const data = validate(uploadSchema, ctx.body);

  const ext = path.extname(data.filename).toLowerCase().slice(1);
  if (!EXTENSIONS.includes(ext)) {
    throw new ApiError(400, 'Допустимые форматы изображений: jpg, jpeg, png, webp, gif');
  }

  const base64 = data.data.replace(/^data:image\/[a-z+.-]+;base64,/, '');
  const buffer = Buffer.from(base64, 'base64');

  if (buffer.length === 0) throw new ApiError(400, 'Изображение пустое');
  if (buffer.length > config.maxUploadSize) {
    throw new ApiError(413, 'Размер изображения не должен превышать 3 МБ');
  }
  if (!looksLikeImage(buffer, ext)) {
    throw new ApiError(400, 'Файл не является изображением');
  }

  const name = `${Date.now()}-${randomBytes(6).toString('hex')}.${ext}`;
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
  await fs.writeFile(path.join(UPLOADS_DIR, name), buffer);

  return created({ url: `/uploads/${name}` });
}

module.exports = { upload };
