'use client';

import { Heart } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchFavorites, addFavorite, removeFavorite } from '@/features/favorites/favoriteApi';
import useAuth from '@/hooks/useAuth';
import { toast } from '@/features/toast/toastStore';

export default function FavoriteButton({ movieId, className = '' }) {
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();

  const { data: favorites } = useQuery({
    queryKey: ['favorites'],
    queryFn: fetchFavorites,
    enabled: isAuthenticated,
  });

  const isFavorite = Boolean(favorites?.some((item) => item.movieId === movieId));

  const mutation = useMutation({
    mutationFn: (nextValue) => (nextValue ? addFavorite(movieId) : removeFavorite(movieId)),
    onSuccess: (_data, nextValue) => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] });
      toast.success(nextValue ? 'Добавлено в избранное' : 'Удалено из избранного');
    },
    onError: (error) => toast.error(error?.response?.data?.message || 'Не удалось обновить избранное'),
  });

  const handleClick = () => {
    if (!isAuthenticated) {
      toast.info('Войдите в аккаунт, чтобы добавлять фильмы в избранное');
      return;
    }
    if (!mutation.isPending) mutation.mutate(!isFavorite);
  };

  return (
    <button
      type="button"
      className={`btn ${isFavorite ? 'btn--accent' : 'btn--secondary'} ${className}`}
      onClick={handleClick}
    >
      <Heart size={18} fill={isFavorite ? 'currentColor' : 'none'} />
      {isFavorite ? 'В избранном' : 'В избранное'}
    </button>
  );
}
