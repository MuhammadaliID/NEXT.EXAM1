'use strict';

const fs = require('fs/promises');
const path = require('path');
const { config } = require('../config/env');
const { readData, updateData } = require('./storage');
const { hashPassword } = require('../utils/password');
const { newId, newTicketCode } = require('../utils/id');

const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');
const POSTERS_DIR = path.join(UPLOADS_DIR, 'posters');

const PALETTES = [
  ['#1a1a2e', '#e94560'],
  ['#0f2027', '#2c5364'],
  ['#232526', '#414345'],
  ['#42275a', '#734b6d'],
  ['#141e30', '#243b55'],
  ['#2c3e50', '#4ca1af'],
  ['#3a1c71', '#d76d77'],
  ['#000428', '#004e92'],
  ['#1f4037', '#99f2c8'],
  ['#41295a', '#2f0743'],
];

const MOVIES = [
  {
    slug: 'interstellar',
    title: 'Интерстеллар',
    description:
      'Когда засуха, пыльные бури и вымирание растений приводят человечество к продовольственному кризису, коллектив исследователей и учёных отправляется сквозь червоточину, которая предположительно соединяет области пространства-времени через большое расстояние.',
    genres: ['Фантастика', 'Драма'],
    duration: 169,
    ageRating: '12+',
    rating: 8.7,
    director: 'Кристофер Нолан',
    cast: ['Мэттью Макконахи', 'Энн Хэтэуэй', 'Джессика Честейн'],
    daysAgo: 3200,
  },
  {
    slug: 'inception',
    title: 'Начало',
    description:
      'Кобб — вор, способный проникать в сны людей и вытаскивать из них секреты. Ему поручили обратную операцию: внедрить идею в сознание жертвы, что считается практически невозможным.',
    genres: ['Фантастика', 'Триллер'],
    duration: 148,
    ageRating: '12+',
    rating: 8.8,
    director: 'Кристофер Нолан',
    cast: ['Леонардо Ди Каприо', 'Джозеф Гордон-Левитт', 'Эллиот Пейдж'],
    daysAgo: 4300,
  },
  {
    slug: 'joker',
    title: 'Джокер',
    description:
      'Отверганный обществом комик Артур Флек начинает медленно сходить с ума, превращаясь в преступника с иконичным гримом, который становится символом хаоса в Готэме.',
    genres: ['Триллер', 'Драма'],
    duration: 122,
    ageRating: '18+',
    rating: 8.4,
    director: 'Тодд Филлипс',
    cast: ['Хоакин Феникс', 'Зази Битц', 'Роберт Де Ниро'],
    daysAgo: 1900,
  },
  {
    slug: 'shawshank',
    title: 'Побег из Шоушенка',
    description:
      'Банкир Энди Дюфрейн осуждён на два пожизненных срока за убийство. В тюрьме он находит настоящего друга и разрабатывает дерзкий план побега.',
    genres: ['Драма'],
    duration: 142,
    ageRating: '16+',
    rating: 9.3,
    director: 'Фрэнк Дарабонт',
    cast: ['Тим Роббинс', 'Морган Фриман', 'Боб Гантон'],
    daysAgo: 8000,
  },
  {
    slug: 'oppenheimer',
    title: 'Оппенгеймер',
    description:
      'История физика Роберта Оппенгеймера и создания атомной бомбы в рамках проекта «Манхэттен» — триумф науки и нравственный выбор учёного.',
    genres: ['Драма', 'История'],
    duration: 180,
    ageRating: '18+',
    rating: 8.6,
    director: 'Кристофер Нолан',
    cast: ['Киллиан Мёрфи', 'Эмили Блант', 'Роберт Дауни мл.'],
    daysAgo: 600,
  },
  {
    slug: 'deadpool-wolverine',
    title: 'Дэдпул и Росомаха',
    description:
      'Дэдпул возвращается и устраивает настоящий хаос, объединившись с Росомахой, чтобы спасти свой мир от исчезновения.',
    genres: ['Боевик', 'Комедия'],
    duration: 128,
    ageRating: '16+',
    rating: 7.7,
    director: 'Шон Леви',
    cast: ['Райан Рейнольдс', 'Хью Джекман', 'Эмма Коррин'],
    daysAgo: 140,
  },
  {
    slug: 'kung-fu-panda-4',
    title: 'Кунг-фу Панда 4',
    description:
      'По должен найти наследника на пост Воина-дракона, но сначала ему предстоит столкнуться с новым врагом и своими страхами.',
    genres: ['Мультфильм', 'Комедия'],
    duration: 94,
    ageRating: '6+',
    rating: 7.0,
    director: 'Митчелл Альтман',
    cast: ['Джек Блэк', 'Аквафина', 'Джеймс Хонг'],
    daysAgo: 45,
  },
  {
    slug: 'avatar-water',
    title: 'Аватар: Путь воды',
    description:
      'Джейк Салли и его семья вынуждены покинуть родную землю и искать убежище среди племён океана, вступая в борьбу с прежними врагами.',
    genres: ['Фантастика', 'Приключения'],
    duration: 192,
    ageRating: '12+',
    rating: 7.6,
    director: 'Джеймс Кэмерон',
    cast: ['Сэм Уортингтон', 'Зои Салдана', 'Сигурни Уивер'],
    daysAgo: 1000,
  },
  {
    slug: 'godfather',
    title: 'Крёстный отец',
    description:
      'Глава мафиозной семьи Корлеоне передаёт власть своему младшему сыну, который не хотел иметь ничего общего с криминальным миром.',
    genres: ['Драма', 'Триллер'],
    duration: 175,
    ageRating: '18+',
    rating: 9.2,
    director: 'Фрэнсис Форд Коппола',
    cast: ['Марлон Брандо', 'Аль Пачино', 'Джеймс Каан'],
    daysAgo: 12000,
  },
  {
    slug: 'spider-verse',
    title: 'Человек-паук: Паутина вселенных',
    description:
      'Майлз Моралес встречает команду паучьих героев из других измерений и должен объединить силы, чтобы остановить угрозу всем мирам.',
    genres: ['Мультфильм', 'Приключения', 'Фантастика'],
    duration: 117,
    ageRating: '6+',
    rating: 8.4,
    director: 'Хоаким Дос Сантос',
    cast: ['Шамик Мур', 'Хейли Стайнфелд', 'Оскар Айзек'],
    daysAgo: 20,
  },
];

const HALLS = [
  { name: 'Зал 1', rows: 8, seatsPerRow: 12, vipRows: [7, 8] },
  { name: 'Зал 2 — IMAX', rows: 10, seatsPerRow: 16, vipRows: [9, 10] },
];

const TIMES = ['09:00', '11:30', '14:00', '16:30', '19:00', '21:30'];

function dateFromToday(offset) {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function escapeXml(value) {
  return value.replace(/[<>&'"]/g, (char) => {
    const map = { '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;' };
    return map[char];
  });
}

function posterSvg(title, paletteIndex) {
  const [from, to] = PALETTES[paletteIndex % PALETTES.length];
  const label = title.length > 18 ? `${title.slice(0, 17)}…` : title;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="900" viewBox="0 0 600 900">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="${from}"/>
      <stop offset="100%" stop-color="${to}"/>
    </linearGradient>
    <radialGradient id="glow" cx="50%" cy="35%" r="60%">
      <stop offset="0%" stop-color="#ffffff" stop-opacity="0.28"/>
      <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="600" height="900" fill="url(#bg)"/>
  <rect width="600" height="900" fill="url(#glow)"/>
  <circle cx="470" cy="170" r="130" fill="#ffffff" opacity="0.08"/>
  <circle cx="120" cy="640" r="180" fill="#000000" opacity="0.18"/>
  <g opacity="0.35" fill="none" stroke="#ffffff" stroke-width="2">
    <rect x="60" y="80" width="480" height="270" rx="14"/>
    <line x1="60" y1="140" x2="540" y2="140"/>
    <line x1="60" y1="290" x2="540" y2="290"/>
  </g>
  <text x="300" y="740" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="46" font-weight="bold" fill="#ffffff">${escapeXml(label)}</text>
  <text x="300" y="790" text-anchor="middle" font-family="Arial, Helvetica, sans-serif" font-size="22" letter-spacing="6" fill="#ffffff" opacity="0.75">CINEMA</text>
</svg>`;
}

async function ensurePoster(slug, title, paletteIndex) {
  const real = path.join(POSTERS_DIR, `${slug}.jpg`);
  try {
    await fs.access(real);
    return `/uploads/posters/${slug}.jpg`;
  } catch {
    // реального постера нет — генерируем заглушку
  }

  const file = path.join(POSTERS_DIR, `${slug}.svg`);
  try {
    await fs.access(file);
  } catch {
    await fs.mkdir(POSTERS_DIR, { recursive: true });
    await fs.writeFile(file, posterSvg(title, paletteIndex), 'utf8');
  }
  return `/uploads/posters/${slug}.svg`;
}

async function seedAdmin() {
  const email = config.admin.email;
  const users = await readData('users.json');
  if (users.some((user) => user.email === email)) return;

  const passwordHash = await hashPassword(config.admin.password);
  await updateData('users.json', (items) => {
    if (items.some((user) => user.email === email)) return;
    items.push({
      id: newId(),
      name: config.admin.name,
      email,
      passwordHash,
      role: 'ADMIN',
      blocked: false,
      phone: '',
      createdAt: new Date().toISOString(),
      refreshToken: null,
    });
  });

  console.log(`[seed] Создан администратор: ${email}`);
}

async function seedMovies() {
  const movies = await readData('movies.json');
  if (movies.length > 0) return;

  const records = [];
  const now = new Date().toISOString();

  for (let i = 0; i < MOVIES.length; i += 1) {
    const item = MOVIES[i];
    const poster = await ensurePoster(item.slug, item.title, i);
    records.push({
      id: newId(),
      title: item.title,
      description: item.description,
      genres: item.genres,
      duration: item.duration,
      ageRating: item.ageRating,
      rating: item.rating,
      director: item.director,
      cast: item.cast,
      poster,
      releaseDate: dateFromToday(-item.daysAgo),
      createdAt: now,
      updatedAt: now,
    });
  }

  await updateData('movies.json', (items) => [...items, ...records]);
  console.log(`[seed] Загружено фильмов: ${records.length}`);
}

async function seedHalls() {
  const halls = await readData('halls.json');
  if (halls.length > 0) return;

  const records = [];
  const seats = [];

  for (const item of HALLS) {
    const hall = {
      id: newId(),
      name: item.name,
      rows: item.rows,
      seatsPerRow: item.seatsPerRow,
      vipRows: item.vipRows,
      createdAt: new Date().toISOString(),
    };
    records.push(hall);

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
  }

  await updateData('halls.json', (items) => [...items, ...records]);
  await updateData('seats.json', (items) => [...items, ...seats]);
  console.log(`[seed] Загружено залов: ${records.length}, мест: ${seats.length}`);
}

async function seedShowtimes() {
  const showtimes = await readData('showtimes.json');
  if (showtimes.length > 0) return;

  const [movies, halls] = await Promise.all([readData('movies.json'), readData('halls.json')]);
  if (movies.length === 0 || halls.length === 0) return;

  const records = [];
  const featured = movies.slice(0, 6);

  for (let day = 0; day < 7; day += 1) {
    for (let index = 0; index < featured.length; index += 1) {
      const movie = featured[index];
      const hall = halls[(index + day) % halls.length];
      records.push({
        id: newId(),
        movieId: movie.id,
        hallId: hall.id,
        date: dateFromToday(day),
        time: TIMES[index % TIMES.length],
        price: 400,
        vipPrice: 750,
        createdAt: new Date().toISOString(),
      });
    }
  }

  await updateData('showtimes.json', (items) => [...items, ...records]);
  console.log(`[seed] Загружено сеансов: ${records.length}`);
}

async function seedBookings() {
  const bookings = await readData('bookings.json');
  if (bookings.length >= 5) return;

  const [showtimes, seats, users] = await Promise.all([
    readData('showtimes.json'),
    readData('seats.json'),
    readData('users.json'),
  ]);
  if (showtimes.length === 0 || users.length === 0) return;

  const user = users.find((item) => item.email !== config.admin.email) || users[0];
  const now = Date.now();

  let state = 42;
  const rand = (max) => {
    state = (state * 1103515245 + 12345) % 2147483648;
    return state % max;
  };

  const plan = [
    { showtimeIndex: 4, count: 5, status: 'CONFIRMED', daysAgo: 0 },
    { showtimeIndex: 10, count: 3, status: 'CONFIRMED', daysAgo: 1 },
    { showtimeIndex: 15, count: 4, status: 'CONFIRMED', daysAgo: 1 },
    { showtimeIndex: 21, count: 6, status: 'CONFIRMED', daysAgo: 2 },
    { showtimeIndex: 27, count: 2, status: 'CANCELLED', daysAgo: 3 },
    { showtimeIndex: 33, count: 4, status: 'CONFIRMED', daysAgo: 3 },
    { showtimeIndex: 38, count: 3, status: 'CONFIRMED', daysAgo: 4 },
  ];

  const occupiedByShowtime = new Map();
  for (const booking of bookings) {
    if (booking.status === 'CANCELLED') continue;
    if (!occupiedByShowtime.has(booking.showtimeId)) {
      occupiedByShowtime.set(booking.showtimeId, new Set());
    }
    for (const seat of booking.seats) {
      occupiedByShowtime.get(booking.showtimeId).add(`${seat.row}-${seat.number}`);
    }
  }

  const records = [];

  for (const item of plan) {
    const showtime = showtimes[item.showtimeIndex % showtimes.length];
    const taken = occupiedByShowtime.get(showtime.id) || new Set();
    const hallSeats = seats.filter(
      (seat) => seat.hallId === showtime.hallId && !taken.has(`${seat.row}-${seat.number}`)
    );
    if (hallSeats.length === 0) continue;

    const chosen = [];
    const used = new Set();
    let guard = 0;
    while (chosen.length < item.count && guard < 300) {
      guard += 1;
      const seat = hallSeats[rand(hallSeats.length)];
      const key = `${seat.row}-${seat.number}`;
      if (used.has(key)) continue;
      used.add(key);
      chosen.push(seat);
    }
    if (chosen.length === 0) continue;

    chosen.sort((a, b) => a.row - b.row || a.number - b.number);
    const totalPrice = chosen.reduce(
      (sum, seat) => sum + (seat.isVip ? showtime.vipPrice : showtime.price),
      0
    );
    const createdAt = new Date(
      now - item.daysAgo * 86400000 - rand(12) * 3600000 - rand(60) * 60000
    ).toISOString();

    records.push({
      id: newId(),
      code: newTicketCode(),
      userId: user.id,
      showtimeId: showtime.id,
      movieId: showtime.movieId,
      hallId: showtime.hallId,
      seats: chosen.map((seat) => ({ row: seat.row, number: seat.number })),
      totalPrice,
      status: item.status,
      createdAt,
      ...(item.status === 'CANCELLED' ? { cancelledAt: createdAt } : {}),
    });

    occupiedByShowtime.set(showtime.id, new Set([
      ...taken,
      ...chosen.map((seat) => `${seat.row}-${seat.number}`),
    ]));
  }

  if (records.length === 0) return;
  await updateData('bookings.json', (items) => [...items, ...records]);
  console.log(`[seed] Добавлено демо-бронирований: ${records.length} (занятые места на сеансах)`);
}

async function seed() {
  await seedAdmin();
  await seedMovies();
  await seedHalls();
  await seedShowtimes();
  await seedBookings();
}

module.exports = { seed };
