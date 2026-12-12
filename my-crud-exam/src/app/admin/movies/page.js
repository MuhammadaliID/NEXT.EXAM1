'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, AlertTriangle } from 'lucide-react';
import MovieTable from '@/components/admin/MovieTable';
import MovieForm from '@/components/admin/MovieForm';
import SearchMovies from '@/components/client/SearchMovies';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Loader from '@/components/ui/Loader';
import { fetchMovies, createMovie, updateMovie, deleteMovie } from '@/features/movies/movieApi';
import { getErrorMessage } from '@/lib/axios';
import { toast } from '@/features/toast/toastStore';

export default function AdminMoviesPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [formError, setFormError] = useState('');

  const { data: movies = [], isLoading } = useQuery({
    queryKey: ['movies'],
    queryFn: () => fetchMovies(),
  });

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) => (id ? updateMovie(id, payload) : createMovie(payload)),
    onSuccess: (_data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['movies'] });
      queryClient.invalidateQueries({ queryKey: ['showtimes'] });
      setFormOpen(false);
      setEditing(null);
      setFormError('');
      toast.success(variables.id ? 'Фильм обновлён' : 'Фильм добавлен');
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteMovie,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['movies'] });
      queryClient.invalidateQueries({ queryKey: ['showtimes'] });
      setDeleting(null);
      toast.success('Фильм удалён');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
      setDeleting(null);
    },
  });

  const filtered = movies.filter((movie) =>
    [movie.title, movie.director, ...(movie.cast || [])].join(' ').toLowerCase().includes(search.toLowerCase())
  );

  const openCreate = () => {
    setEditing(null);
    setFormError('');
    setFormOpen(true);
  };

  const openEdit = (movie) => {
    setEditing(movie);
    setFormError('');
    setFormOpen(true);
  };

  return (
    <>
      <div className="admin-toolbar">
        <h2 className="admin-toolbar__title">Фильмы ({movies.length})</h2>
        <div className="admin-toolbar__actions">
          <Link href="/admin/showtimes" className="btn btn--secondary btn--sm">
            Расписание
          </Link>
          <button type="button" className="btn btn--primary btn--sm" onClick={openCreate}>
            <Plus size={16} /> Добавить фильм
          </button>
        </div>
      </div>

      <div className="table-toolbar">
        <SearchMovies value={search} onChange={setSearch} placeholder="Поиск по названию, режиссёру, актёрам…" />
      </div>

      {isLoading ? (
        <Loader text="Загружаем фильмы…" />
      ) : (
        <MovieTable movies={filtered} onEdit={openEdit} onDelete={setDeleting} />
      )}

      {formOpen && (
        <MovieForm
          movie={editing}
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
        <Modal title="Удалить фильм?" onClose={() => setDeleting(null)} width="small">
          <p style={{ color: 'var(--text-soft)', fontSize: 14.5, lineHeight: 1.6 }}>
            <AlertTriangle size={16} style={{ color: 'var(--accent)', verticalAlign: '-3px' }} />{' '}
            «{deleting.title}» будет удалён вместе с расписанием сеансов. Действие нельзя отменить.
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
