'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Pencil, Trash2, AlertTriangle } from 'lucide-react';
import ShowtimeForm from '@/components/admin/ShowtimeForm';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Loader from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import Badge from '@/components/ui/Badge';
import { fetchShowtimes, createShowtime, updateShowtime, deleteShowtime } from '@/features/showtimes/showtimeApi';
import { fetchMovies } from '@/features/movies/movieApi';
import { fetchHalls } from '@/features/halls/hallApi';
import { getErrorMessage } from '@/lib/axios';
import { formatPrice, formatDateLong } from '@/lib/format';
import { toast } from '@/features/toast/toastStore';

export default function AdminShowtimesPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState('');
  const [deleting, setDeleting] = useState(null);
  const [movieFilter, setMovieFilter] = useState('');
  const [hallFilter, setHallFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const { data: showtimes = [], isLoading } = useQuery({
    queryKey: ['showtimes'],
    queryFn: () => fetchShowtimes(),
  });

  const { data: movies = [] } = useQuery({
    queryKey: ['movies'],
    queryFn: () => fetchMovies(),
  });

  const { data: halls = [] } = useQuery({
    queryKey: ['halls'],
    queryFn: fetchHalls,
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ['showtimes'] });
    queryClient.invalidateQueries({ queryKey: ['showtimes', { movieId: undefined }] });
  };

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) => (id ? updateShowtime(id, payload) : createShowtime(payload)),
    onSuccess: (_data, variables) => {
      invalidate();
      setFormOpen(false);
      setEditing(null);
      setFormError('');
      toast.success(variables.id ? 'Сеанс обновлён' : 'Сеанс добавлен');
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteShowtime,
    onSuccess: () => {
      invalidate();
      setDeleting(null);
      toast.success('Сеанс удалён');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
      setDeleting(null);
    },
  });

  const filtered = showtimes.filter(
    (item) =>
      (!movieFilter || item.movieId === movieFilter) &&
      (!hallFilter || item.hallId === hallFilter) &&
      (!dateFilter || item.date === dateFilter)
  );

  const hasFilters = Boolean(movieFilter || hallFilter || dateFilter);

  return (
    <>
      <div className="admin-toolbar">
        <h2 className="admin-toolbar__title">Расписание ({showtimes.length})</h2>
        <div className="admin-toolbar__actions">
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => {
              setEditing(null);
              setFormError('');
              setFormOpen(true);
            }}
          >
            <Plus size={16} /> Добавить сеанс
          </button>
        </div>
      </div>

      <div className="table-toolbar">
        <select
          className="select"
          value={movieFilter}
          onChange={(event) => setMovieFilter(event.target.value)}
          aria-label="Фильтр по фильму"
        >
          <option value="">Все фильмы</option>
          {movies.map((movie) => (
            <option key={movie.id} value={movie.id}>
              {movie.title}
            </option>
          ))}
        </select>

        <select
          className="select"
          value={hallFilter}
          onChange={(event) => setHallFilter(event.target.value)}
          aria-label="Фильтр по залу"
        >
          <option value="">Все залы</option>
          {halls.map((hall) => (
            <option key={hall.id} value={hall.id}>
              {hall.name}
            </option>
          ))}
        </select>

        <input
          type="date"
          className="select"
          value={dateFilter}
          onChange={(event) => setDateFilter(event.target.value)}
          aria-label="Фильтр по дате"
        />

        {hasFilters && (
          <button
            type="button"
            className="btn btn--ghost btn--sm"
            onClick={() => {
              setMovieFilter('');
              setHallFilter('');
              setDateFilter('');
            }}
          >
            Сбросить
          </button>
        )}
      </div>

      {isLoading ? (
        <Loader text="Загружаем расписание…" />
      ) : filtered.length === 0 ? (
        <EmptyState
          title="Сеансов не найдено"
          description={hasFilters ? 'Измените фильтры или добавьте новый сеанс' : 'Добавьте первый сеанс'}
          action={
            <button
              type="button"
              className="btn btn--primary"
              onClick={() => {
                setEditing(null);
                setFormOpen(true);
              }}
            >
              Добавить сеанс
            </button>
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Фильм</th>
                <th>Зал</th>
                <th>Дата</th>
                <th>Время</th>
                <th>Цена / VIP</th>
                <th style={{ textAlign: 'right' }}>Действия</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id}>
                  <td>
                    <div style={{ fontWeight: 600 }}>{item.movieTitle}</div>
                    <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                      {item.ageRating} · {Math.floor(item.movieDuration / 60)} ч {item.movieDuration % 60} мин
                    </div>
                  </td>
                  <td>
                    <Badge variant="accent">{item.hallName}</Badge>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>{formatDateLong(item.date)}</td>
                  <td style={{ fontWeight: 600 }}>{item.time}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>
                    {formatPrice(item.price)} <span style={{ color: 'var(--gold)' }}>/ {formatPrice(item.vipPrice)}</span>
                  </td>
                  <td>
                    <div className="table__actions">
                      <button
                        type="button"
                        className="icon-btn"
                        title="Редактировать"
                        onClick={() => {
                          setEditing(item);
                          setFormError('');
                          setFormOpen(true);
                        }}
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        type="button"
                        className="icon-btn icon-btn--danger"
                        title="Удалить"
                        onClick={() => setDeleting(item)}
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
      )}

      {formOpen && (
        <ShowtimeForm
          showtime={editing}
          movies={movies}
          halls={halls}
          submitting={saveMutation.isPending}
          serverError={formError}
          onClose={() => {
            setFormOpen(false);
            setFormError('');
          }}
          onSubmit={(payload) => saveMutation.mutate({ id: editing?.id, payload })}
        />
      )}

      {deleting && (
        <Modal title="Удалить сеанс?" onClose={() => setDeleting(null)} width="small">
          <p style={{ color: 'var(--text-soft)', fontSize: 14.5, lineHeight: 1.6 }}>
            <AlertTriangle size={16} style={{ color: 'var(--accent)', verticalAlign: '-3px' }} />{' '}
            Сеанс «{deleting.movieTitle}» {formatDateLong(deleting.date)} в {deleting.time} будет
            удалён. Если по нему есть активные бронирования, удаление не пройдёт.
          </p>
          <div className="admin-form__actions">
            <Button variant="ghost" onClick={() => setDeleting(null)}>
              Отмена
            </Button>
            <Button
              variant="danger"
              loading={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate(deleting.id)}
            >
              <Trash2 size={16} /> Удалить
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
