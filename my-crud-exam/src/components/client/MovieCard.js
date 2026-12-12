'use client';

import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Heart, Clock, Star } from 'lucide-react';
import { fetchFavorites, addFavorite, removeFavorite } from '@/features/favorites/favoriteApi';
import { resolvePosterUrl } from '@/lib/axios';
import { formatDuration } from '@/lib/format';
import useAuth from '@/hooks/useAuth';
import { toast } from '@/features/toast/toastStore';

export default function MovieCard({ movie }) {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  const { data: favorites } = useQuery({
    queryKey: ['favorites'],
    queryFn: fetchFavorites,
    enabled: isAuthenticated,
  });

  const isFavorite = Boolean(favorites?.some((item) => item.movieId === movie.id));

  const favoriteMutation = useMutation({
    mutationFn: (nextValue) =>
      nextValue ? addFavorite(movie.id) : removeFavorite(movie.id),
    onSuccess: (_data, nextValue) => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      toast.success(nextValue ? 'Добавлено в избранное' : 'Удалено из избранного');
    },
    onError: (error) => {
      toast.error(error?.response?.data?.message || 'Не удалось обновить избранное');
    },
  });

  const handleFavorite = (event) => {
    event.preventDefault();
    event.stopPropagation();
    if (!isAuthenticated) {
      toast.info('Войдите в аккаунт, чтобы добавлять фильмы в избранное');
      return;
    }
    if (favoriteMutation.isPending) return;
    favoriteMutation.mutate(!isFavorite);
  };

  return (
    <article className="movie-card">
      <Link href={`/movies/${movie.id}`} className="movie-card__poster">
        {movie.poster ? (
          <img src={resolvePosterUrl(movie.poster)} alt={movie.title} loading="lazy" />
        ) : (
          <div className="movie-card__placeholder">{movie.title}</div>
        )}
        <span className="movie-card__rating">
          <Star size={13} /> {Number(movie.rating).toFixed(1)}
        </span>
        <span className="movie-card__age">{movie.ageRating}</span>
      </Link>

      <button
        type="button"
        className={`movie-card__favorite ${isFavorite ? 'movie-card__favorite--active' : ''}`}
        onClick={handleFavorite}
        aria-label={isFavorite ? 'Убрать из избранного' : 'Добавить в избранное'}
      >
        <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
      </button>

      <div className="movie-card__body">
        <h3 className="movie-card__title">
          <Link href={`/movies/${movie.id}`}>{movie.title}</Link>
        </h3>
        <p className="movie-card__genres">{(movie.genres || []).join(' · ')}</p>
        <div className="movie-card__meta">
          <span>
            <Clock size={14} /> {formatDuration(movie.duration)}
          </span>
          {movie.bookingsCount > 0 && <span>{movie.bookingsCount} бронирований</span>}
        </div>
        <Link href={`/movies/${movie.id}`} className="btn btn--primary btn--block">
          Подробнее
        </Link>
      </div>
    </article>
  );
}
