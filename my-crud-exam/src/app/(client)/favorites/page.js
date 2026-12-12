'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { Heart, Clapperboard } from 'lucide-react';
import MovieList from '@/components/client/MovieList';
import Loader from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import { fetchFavorites } from '@/features/favorites/favoriteApi';
import useAuth from '@/hooks/useAuth';

export default function FavoritesPage() {
  const { isAuthenticated, hydrated } = useAuth();

  const { data: favorites = [], isLoading } = useQuery({
    queryKey: ['favorites'],
    queryFn: fetchFavorites,
    enabled: isAuthenticated,
  });

  if (!hydrated || (hydrated && !isAuthenticated)) {
    return (
      <>
        <Loader text="Проверяем авторизацию…" />
      </>
    );
  }

  if (isLoading) {
    return (
      <>
        <Loader text="Загружаем избранное…" />
      </>
    );
  }

  const movies = favorites.map((item) => item.movie);

  return (
    <>
      <main className="page">
        <div className="container">
          <h1 className="page-title">Избранное</h1>
          <p className="page-subtitle">
            Фильмы, которые вы отложили на потом — добавляйте кнопкой «сердечко»
          </p>

          {movies.length === 0 ? (
            <EmptyState
              icon={Heart}
              title="В избранном пусто"
              description="Отмечайте понравившиеся фильмы — они появятся здесь"
              action={
                <Link href="/movies" className="btn btn--primary">
                  <Clapperboard size={17} /> Перейти к фильмам
                </Link>
              }
            />
          ) : (
            <div style={{ marginTop: 28 }}>
              <MovieList movies={movies} />
            </div>
          )}
        </div>
      </main>
    </>
  );
}
