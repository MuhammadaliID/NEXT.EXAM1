'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Film } from 'lucide-react';
import MovieList from '@/components/client/MovieList';
import SearchMovies from '@/components/client/SearchMovies';
import MovieFilter from '@/components/client/MovieFilter';
import Pagination from '@/components/ui/Pagination';
import { fetchMovies } from '@/features/movies/movieApi';
import useDebounce from '@/hooks/useDebounce';

const GENRES = [
  'Фантастика',
  'Боевик',
  'Драма',
  'Комедия',
  'Триллер',
  'Мультфильм',
  'Приключения',
  'История',
];

const PAGE_SIZE = 12;

export default function MoviesPage() {
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebounce(search, 300);

  const { data: movies = [], isLoading } = useQuery({
    queryKey: ['movies', { search: debouncedSearch, genre }],
    queryFn: () =>
      fetchMovies({
        search: debouncedSearch || undefined,
        genre: genre || undefined,
      }),
  });

  const totalPages = Math.max(1, Math.ceil(movies.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = movies.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  const handleSearch = (value) => {
    setSearch(value);
    setPage(1);
  };

  const handleGenre = (value) => {
    setGenre(value);
    setPage(1);
  };

  return (
    <>
      <main className="page">
        <div className="container">
          <h1 className="page-title">Каталог фильмов</h1>
          <p className="page-subtitle">
            Найдите фильм по названию, режиссёру или актёрам и выберите удобный сеанс
          </p>

          <div className="home-controls">
            <SearchMovies value={search} onChange={handleSearch} />
            <MovieFilter genres={GENRES} value={genre} onChange={handleGenre} />
          </div>

          <div style={{ marginTop: 28 }}>
            <MovieList
              movies={visible}
              loading={isLoading}
              emptyTitle="Фильмы не найдены"
            />
          </div>

          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onChange={setPage}
          />

          {!isLoading && movies.length > 0 && (
            <p
              style={{
                textAlign: 'center',
                color: 'var(--text-muted)',
                fontSize: 13,
                marginTop: 18,
              }}
            >
              <Film size={13} style={{ display: 'inline', verticalAlign: '-2px' }} /> Всего
              фильмов: {movies.length}
            </p>
          )}
        </div>
      </main>
    </>
  );
}
