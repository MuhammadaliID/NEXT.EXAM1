'use strict';

const fs = require('fs/promises');
const path = require('path');
const { ApiError } = require('../utils/errors');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');

const FILES = [
  'users.json',
  'movies.json',
  'halls.json',
  'seats.json',
  'showtimes.json',
  'bookings.json',
  'favorites.json',
  'reviews.json',
];

const locks = new Map();

function assertKnownFile(fileName) {
  if (!FILES.includes(fileName)) {
    throw new Error(`Неизвестный файл хранилища: ${fileName}`);
  }
}

function filePath(fileName) {
  return path.join(DATA_DIR, `${fileName}`);
}

async function writeAtomic(file, data) {
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), 'utf8');
  await fs.rename(tmp, file);
}

async function ensureDataDir() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await Promise.all(
    FILES.map(async (fileName) => {
      try {
        await fs.access(filePath(fileName));
      } catch {
        await writeAtomic(filePath(fileName), []);
      }
    })
  );
}

async function readData(fileName) {
  assertKnownFile(fileName);
  const file = filePath(fileName);

  let raw;
  try {
    raw = await fs.readFile(file, 'utf8');
  } catch (error) {
    if (error.code === 'ENOENT') {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await writeAtomic(file, []);
      return [];
    }
    throw new ApiError(500, `Не удалось прочитать хранилище "${fileName}"`);
  }

  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) throw new Error('not an array');
    return parsed;
  } catch {
    throw new ApiError(500, `Файл хранилища "${fileName}" повреждён`);
  }
}

async function writeData(fileName, data) {
  assertKnownFile(fileName);
  if (!Array.isArray(data)) throw new Error('Данные хранилища должны быть массивом');
  await fs.mkdir(DATA_DIR, { recursive: true });
  await writeAtomic(filePath(fileName), data);
}

/**
 * Выполняет чтение-изменение-запись строго по одному файлу за раз.
 * Операции над одним файлом выполняются последовательно, поэтому
 * одновременные запросы не могут прочитать устаревшие данные и
 * записать поверх друг друга.
 *
 * Апдейтер получает массив данных и может:
 *  - изменить его на месте (тогда вернуть можно что угодно);
 *  - вернуть новый массив — он станет новым содержимым файла.
 */
function withLock(fileName, task) {
  const previous = locks.get(fileName) || Promise.resolve();
  const next = previous.then(() => task());
  locks.set(
    fileName,
    next.then(
      () => {},
      () => {}
    )
  );
  return next;
}

async function updateData(fileName, updater) {
  return withLock(fileName, async () => {
    const data = await readData(fileName);
    const result = await updater(data);
    await writeData(fileName, Array.isArray(result) ? result : data);
    return result;
  });
}

module.exports = { DATA_DIR, FILES, ensureDataDir, readData, writeData, updateData, withLock };
