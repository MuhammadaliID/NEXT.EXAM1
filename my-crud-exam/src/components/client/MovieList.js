'use client';

import { SearchX } from 'lucide-react';
import MovieCard from './MovieCard';
import EmptyState from '@/components/ui/EmptyState';

export default function MovieList({ movies, loading = false, emptyTitle = 'Фильмов пока нет' }) {
  if (loading) {
    return (
      <div className="movie-grid">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index} className="movie-card movie-card--skeleton">
            <div className="skeleton skeleton--poster" />
            <div className="skeleton skeleton--line" />
            <div className="skeleton skeleton--line skeleton--short" />
          </div>
        ))}
      </div>
    );
  }

  if (!movies || movies.length === 0) {
    return (
      <EmptyState
        icon={SearchX}
        title={emptyTitle}
        description="Попробуйте изменить запрос или фильтр по жанру"
      />
    );
  }

  return (
    <div className="movie-grid">
      {movies.map((movie) => (
        <MovieCard key={movie.id} movie={movie} />
      ))}
    </div>
  );
}
