'use client';

import { Pencil, Trash2, Star } from 'lucide-react';
import EmptyState from '@/components/ui/EmptyState';
import Badge from '@/components/ui/Badge';
import { resolvePosterUrl } from '@/lib/axios';
import { formatDuration, formatDateLong } from '@/lib/format';

export default function MovieTable({ movies, loading, onEdit, onDelete }) {
  if (!loading && movies.length === 0) {
    return <EmptyState title="Фильмы не найдены" description="Добавьте фильм или измените поиск" />;
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Фильм</th>
            <th>Жанры</th>
            <th>Хронометраж</th>
            <th>Рейтинг</th>
            <th>Премьера</th>
            <th style={{ textAlign: 'right' }}>Действия</th>
          </tr>
        </thead>
        <tbody>
          {movies.map((movie) => (
            <tr key={movie.id}>
              <td>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', minWidth: 210 }}>
                  <img
                    src={resolvePosterUrl(movie.poster)}
                    alt={movie.title}
                    style={{
                      width: 40,
                      height: 58,
                      objectFit: 'cover',
                      borderRadius: 6,
                      background: 'var(--surface)',
                    }}
                  />
                  <div>
                    <div style={{ fontWeight: 600 }}>{movie.title}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                      {movie.director} · {movie.ageRating}
                    </div>
                  </div>
                </div>
              </td>
              <td>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  {(movie.genres || []).map((genre) => (
                    <Badge key={genre} variant="accent">
                      {genre}
                    </Badge>
                  ))}
                </div>
              </td>
              <td>{formatDuration(movie.duration)}</td>
              <td>
                <Badge variant="gold">
                  <Star size={12} /> {Number(movie.rating).toFixed(1)}
                </Badge>
              </td>
              <td style={{ whiteSpace: 'nowrap' }}>{formatDateLong(movie.releaseDate)}</td>
              <td>
                <div className="table__actions">
                  <button
                    type="button"
                    className="icon-btn"
                    title="Редактировать"
                    onClick={() => onEdit(movie, 'edit')}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    title="Удалить"
                    onClick={() => onDelete(movie)}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
