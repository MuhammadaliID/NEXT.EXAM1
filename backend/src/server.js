'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const { config } = require('./config/env');
const { handleRequest } = require('./router');
const { ensureDataDir } = require('./services/storage');
const { seed } = require('./services/seed');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

const STATIC_TYPES = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
};

function serveStatic(pathname) {
  const relative = pathname.replace(/^\/uploads\/?/, '');
  if (!relative) return null;

  const filePath = path.resolve(UPLOADS_DIR, relative);
  if (filePath !== UPLOADS_DIR && !filePath.startsWith(UPLOADS_DIR + path.sep)) return null;

  const type = STATIC_TYPES[path.extname(filePath).toLowerCase()];
  if (!type) return null;

  try {
    const stat = fs.statSync(filePath);
    if (!stat.isFile()) return null;
    return { filePath, type, size: stat.size };
  } catch {
    return null;
  }
}

const server = http.createServer((req, res) => {
  let pathname = '/';
  try {
    pathname = new URL(req.url, `http://${req.headers.host || 'localhost'}`).pathname;
  } catch {
    // Разберёт router
  }

  if (pathname.startsWith('/uploads/')) {
    const file = serveStatic(pathname);
    if (file) {
      res.writeHead(200, {
        'Content-Type': file.type,
        'Content-Length': file.size,
        'Cache-Control': 'public, max-age=86400',
      });
      fs.createReadStream(file.filePath).pipe(res);
      return;
    }
  }

  handleRequest(req, res);
});

async function start() {
  await ensureDataDir();
  await seed();

  server.listen(config.port, () => {
    console.log(`[server] Cinema API запущен: http://localhost:${config.port}`);
  });
}

start().catch((error) => {
  console.error('[server] Не удалось запустить сервер:', error);
  process.exit(1);
});

process.on('unhandledRejection', (error) => {
  console.error('[server] Необработанный rejection:', error);
});
