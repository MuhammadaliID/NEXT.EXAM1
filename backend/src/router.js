'use strict';

const { sendJson, readBody } = require('./utils/http');
const { ApiError } = require('./utils/errors');
const { config } = require('./config/env');

const routes = [
  ...require('./routes/auth'),
  ...require('./routes/movies'),
  ...require('./routes/halls'),
  ...require('./routes/showtimes'),
  ...require('./routes/bookings'),
  ...require('./routes/favorites'),
  ...require('./routes/admin'),
];

function matchPath(pattern, pathname) {
  const patternParts = pattern.split('/').filter(Boolean);
  const pathParts = pathname.split('/').filter(Boolean);
  if (patternParts.length !== pathParts.length) return null;

  const params = {};
  for (let i = 0; i < patternParts.length; i += 1) {
    const expected = patternParts[i];
    const actual = pathParts[i];
    if (expected.startsWith(':')) params[expected.slice(1)] = decodeURIComponent(actual);
    else if (expected !== actual) return null;
  }
  return params;
}

function matchRoute(method, pathname) {
  for (const route of routes) {
    if (route.method !== method) continue;
    const params = matchPath(route.path, pathname);
    if (params) return { route, params };
  }
  return null;
}

function applyCors(req, res) {
  const origin = req.headers.origin;
  if (!origin) return;
  const allowed = config.corsOrigin === '*' || origin === config.corsOrigin;
  if (!allowed) return;
  res.setHeader('Access-Control-Allow-Origin', config.corsOrigin === '*' ? origin : config.corsOrigin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,PATCH,DELETE,OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Max-Age', '86400');
}

function handleError(error, res) {
  if (res.writableEnded) return;
  if (error instanceof ApiError) {
    sendJson(res, error.status, { message: error.message, ...(error.details ? { details: error.details } : {}) });
    return;
  }
  console.error('[server] Необработанная ошибка:', error);
  sendJson(res, 500, { message: 'Внутренняя ошибка сервера' });
}

async function handleRequest(req, res) {
  applyCors(req, res);

  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    res.end();
    return;
  }

  let url;
  try {
    url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  } catch {
    sendJson(res, 400, { message: 'Некорректный URL запроса' });
    return;
  }

  try {
    const matched = matchRoute(req.method, url.pathname);
    if (!matched) throw new ApiError(404, 'Маршрут не найден');

    const { route, params } = matched;
    const ctx = {
      req,
      res,
      params,
      query: Object.fromEntries(url.searchParams),
      body: null,
      user: null,
    };

    ctx.body = await readBody(req, route.maxBodySize || config.defaultBodyLimit);

    for (const middleware of route.middleware || []) {
      await middleware(ctx);
    }

    const result = await route.handler(ctx);
    if (res.writableEnded) return;

    if (result && typeof result.status === 'number' && result.body !== undefined) {
      sendJson(res, result.status, result.body);
    } else {
      sendJson(res, 200, result === undefined ? { success: true } : result);
    }
  } catch (error) {
    handleError(error, res);
  }
}

module.exports = { handleRequest };
