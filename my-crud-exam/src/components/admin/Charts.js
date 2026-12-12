'use client';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { resolvePosterUrl } from '@/lib/axios';
import { formatPrice } from '@/lib/format';

const STATUS_META = {
  CONFIRMED: { label: 'Подтверждены', color: '#2ecc71' },
  CANCELLED: { label: 'Отменены', color: '#e50914' },
  COMPLETED: { label: 'Завершены', color: '#f5c518' },
};

const tooltipStyle = {
  background: '#141418',
  border: '1px solid #2a2a31',
  borderRadius: 10,
  color: '#f5f5f7',
  fontSize: 13,
};

export function SalesChart({ data }) {
  return (
    <div className="chart-card">
      <h3 className="chart-card__title">Выручка по дням (14 дней)</h3>
      <div className="chart-card__body">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 6, right: 8, left: -14, bottom: 0 }}>
            <defs>
              <linearGradient id="salesFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#e50914" stopOpacity={0.55} />
                <stop offset="100%" stopColor="#e50914" stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <CartesianGrid stroke="#23232a" strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="label" stroke="#8a8a94" fontSize={11.5} tickLine={false} axisLine={false} />
            <YAxis stroke="#8a8a94" fontSize={11.5} tickLine={false} axisLine={false} />
            <Tooltip contentStyle={tooltipStyle} formatter={(value) => [formatPrice(value), 'Выручка']} />
            <Area
              type="monotone"
              dataKey="total"
              stroke="#e50914"
              strokeWidth={2.5}
              fill="url(#salesFill)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function StatusChart({ data }) {
  const chartData = data.map((item) => ({
    ...item,
    label: (STATUS_META[item.status] || { label: item.status }).label,
  }));

  return (
    <div className="chart-card">
      <h3 className="chart-card__title">Бронирования по статусам</h3>
      <div className="chart-card__body">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={chartData}
              dataKey="count"
              nameKey="label"
              innerRadius={62}
              outerRadius={96}
              paddingAngle={4}
            >
              {chartData.map((entry) => (
                <Cell
                  key={entry.status}
                  fill={(STATUS_META[entry.status] || { color: '#8a8a94' }).color}
                />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} />
            <Legend wrapperStyle={{ fontSize: 12.5, color: '#c9c9d1' }} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function PopularList({ movies }) {
  const max = movies.length ? Math.max(...movies.map((item) => item.bookings)) : 1;

  return (
    <div className="chart-card">
      <h3 className="chart-card__title">Популярные фильмы</h3>
      <div className="popular-list">
        {movies.map((movie) => (
          <div key={movie.id} className="popular-item">
            <img
              className="popular-item__poster"
              src={resolvePosterUrl(movie.poster)}
              alt={movie.title}
            />
            <div className="popular-item__info">
              <div className="popular-item__title">{movie.title}</div>
              <div className="popular-item__bar">
                <div
                  className="popular-item__bar-fill"
                  style={{ width: `${Math.max(6, (movie.bookings / max) * 100)}%` }}
                />
              </div>
            </div>
            <span className="popular-item__count">{movie.bookings} брони.</span>
          </div>
        ))}
      </div>
    </div>
  );
}
