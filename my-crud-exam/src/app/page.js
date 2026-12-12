'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Flame, Sparkles, Search as SearchIcon, ArrowRight } from 'lucide-react';
import Navbar from '@/components/client/Navbar';
import Footer from '@/components/client/Footer';
import MovieList from '@/components/client/MovieList';
import SectionHeader from '@/components/client/SectionHeader';
import SearchMovies from '@/components/client/SearchMovies';
import MovieFilter from '@/components/client/MovieFilter';
import { fetchMovies } from '@/features/movies/movieApi';
import { resolvePosterUrl } from '@/lib/axios';
import useDebounce from '@/hooks/useDebounce';
import useAuth from '@/hooks/useAuth';
import { useState } from 'react';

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

export default function HomePage() {
  const [search, setSearch] = useState('');
  const [genre, setGenre] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const { isAuthenticated, isAdmin } = useAuth();

  const { data: movies = [], isLoading } = useQuery({
    queryKey: ['movies'],
    queryFn: () => fetchMovies(),
  });

  const popular = [...movies]
    .sort((a, b) => b.bookingsCount - a.bookingsCount || b.rating - a.rating)
    .slice(0, 6);

  const fresh = [...movies]
    .sort((a, b) => (b.releaseDate || '').localeCompare(a.releaseDate || ''))
    .slice(0, 6);

  const filtered = movies.filter((movie) => {
    const matchesGenre = !genre || (movie.genres || []).includes(genre);
    const haystack = [movie.title, movie.director, ...(movie.cast || [])].join(' ').toLowerCase();
    const matchesSearch = !debouncedSearch || haystack.includes(debouncedSearch.toLowerCase());
    return matchesGenre && matchesSearch;
  });

  const showAll = filtered.slice(0, 12);

  const heroPosters = (popular.length >= 3 ? popular : movies)
    .filter((movie) => movie.poster)
    .slice(0, 3);

  return (
    <>
      <Navbar />
      <main className="page">
        <div className="container">
          <section className="hero">
            <div className="hero__content">
              <span className="hero__badge">
                <span className="hero__badge-dot" />
                Онлайн-бронирование билетов
              </span>
              <h1 className="hero__title">
                Ваше место в зале — <span>уже здесь</span>
              </h1>
              <p className="hero__text">
                Выбирайте фильмы, дату и удобные места на интерактивной схеме зала.
                Билет приходит с QR-кодом — покажите его на входе.
              </p>
              <div className="hero__actions">
                <Link href="/movies" className="btn btn--primary btn--lg">
                  Смотреть фильмы <ArrowRight size={18} />
                </Link>
                {!isAuthenticated && (
                  <Link href="/register" className="btn btn--ghost btn--lg">
                    Создать аккаунт
                  </Link>
                )}
                {isAdmin && (
                  <Link href="/admin" className="btn btn--ghost btn--lg">
                    Админ-панель
                  </Link>
                )}
              </div>
            </div>
            {heroPosters.length > 0 && (
              <div className="hero__collage" aria-hidden="true">
                {heroPosters.map((movie) => (
                  <div key={movie.id} className="hero__poster">
                    <img src={resolvePosterUrl(movie.poster)} alt="" />
                  </div>
                ))}
              </div>
            )}
          </section>

          <div className="home-controls">
            <SearchMovies value={search} onChange={setSearch} />
            <MovieFilter genres={GENRES} value={genre} onChange={setGenre} />
          </div>

          {!debouncedSearch && !genre && (
            <>
              <SectionHeader title="Популярные фильмы" icon={Flame} />
              <MovieList movies={popular} loading={isLoading} emptyTitle="Пока нет популярных фильмов" />

              <SectionHeader title="Новинки" icon={Sparkles} />
              <MovieList movies={fresh} loading={isLoading} emptyTitle="Новинок пока нет" />
            </>
          )}

          <SectionHeader
            title={debouncedSearch || genre ? 'Результаты поиска' : 'Все фильмы'}
            icon={SearchIcon}
            action={
              <Link href="/movies" className="section-header__action">
                Полный каталог →
              </Link>
            }
          />
          <MovieList
            movies={showAll}
            loading={isLoading}
            emptyTitle="Ничего не найдено"
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
