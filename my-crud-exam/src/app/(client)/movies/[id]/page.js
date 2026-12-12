'use client';

import { Suspense, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Star,
  Clock,
  Calendar,
  User,
  Clapperboard,
  Ticket,
  Send,
  ArrowLeft,
} from 'lucide-react';
import Loader from '@/components/ui/Loader';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import EmptyState from '@/components/ui/EmptyState';
import FavoriteButton from '@/components/client/FavoriteButton';
import ShowtimeCard from '@/components/client/ShowtimeCard';
import { fetchMovie } from '@/features/movies/movieApi';
import { fetchShowtimes } from '@/features/showtimes/showtimeApi';
import { fetchReviews, createReview } from '@/features/reviews/reviewApi';
import { formatDuration, formatDateLong, formatPrice, formatShortDate, formatWeekday } from '@/lib/format';
import { resolvePosterUrl, getErrorMessage } from '@/lib/axios';
import useAuth from '@/hooks/useAuth';
import { toast } from '@/features/toast/toastStore';

const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(10),
  text: z.string().min(3, 'Напишите хотя бы несколько слов').max(1000),
});

function MovieDetailPageContent() {
  const params = useParams();
  const router = useRouter();
  const id = params.id;
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuth();

  const [selectedDate, setSelectedDate] = useState(null);

  const { data: movie, isLoading } = useQuery({
    queryKey: ['movie', id],
    queryFn: () => fetchMovie(id),
    enabled: Boolean(id),
  });

  const { data: showtimes = [] } = useQuery({
    queryKey: ['showtimes', { movieId: id }],
    queryFn: () => fetchShowtimes({ movieId: id }),
    enabled: Boolean(id),
  });

  const { data: reviews = [] } = useQuery({
    queryKey: ['reviews', id],
    queryFn: () => fetchReviews(id),
    enabled: Boolean(id),
  });

  const dates = useMemo(
    () => [...new Set(showtimes.map((item) => item.date))].sort(),
    [showtimes]
  );

  const activeDate = selectedDate && dates.includes(selectedDate) ? selectedDate : dates[0];
  const dayShowtimes = showtimes.filter((item) => item.date === activeDate);

  const minPrice = showtimes.length ? Math.min(...showtimes.map((item) => item.price)) : 0;
  const minVipPrice = showtimes.length ? Math.min(...showtimes.map((item) => item.vipPrice)) : 0;

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(reviewSchema), defaultValues: { rating: 8, text: '' } });

  const reviewMutation = useMutation({
    mutationFn: (values) => createReview({ ...values, movieId: id, rating: Number(values.rating) }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reviews', id] });
      reset({ rating: 8, text: '' });
      toast.success('Спасибо за отзыв!');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

  if (isLoading) {
    return (
      <>
        <Loader text="Загружаем фильм…" />
      </>
    );
  }

  if (!movie) {
    return (
      <>
        <main className="page">
          <div className="container">
            <EmptyState
              title="Фильм не найден"
              description="Возможно, он был удалён администратором"
              action={
                <Link href="/movies" className="btn btn--primary">
                  К каталогу
                </Link>
              }
            />
          </div>
        </main>
      </>
    );
  }

  const myReview = reviews.find((item) => item.userId === user?.id);

  return (
    <>
      <main className="page">
        <div className="container">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => router.back()}>
            <ArrowLeft size={16} /> Назад
          </button>

          <div className="movie-detail" style={{ marginTop: 24 }}>
            <div className="movie-detail__poster">
              {movie.poster ? (
                <img src={resolvePosterUrl(movie.poster)} alt={movie.title} />
              ) : (
                <div className="movie-detail__poster-placeholder">{movie.title}</div>
              )}
            </div>

            <div>
              <div className="movie-detail__badges">
                <span className="badge badge--gold">
                  <Star size={13} /> {Number(movie.rating).toFixed(1)}
                </span>
                <span className="badge badge--default">{movie.ageRating}</span>
                <span className="badge badge--default">
                  <Clock size={13} /> {formatDuration(movie.duration)}
                </span>
                {(movie.genres || []).map((genre) => (
                  <span key={genre} className="badge badge--accent">
                    {genre}
                  </span>
                ))}
              </div>

              <h1 className="movie-detail__title">{movie.title}</h1>
              <p className="movie-detail__description">{movie.description}</p>

              <div className="movie-facts">
                <div className="movie-fact">
                  <span className="movie-fact__label">Режиссёр</span>
                  <span className="movie-fact__value">{movie.director}</span>
                </div>
                <div className="movie-fact">
                  <span className="movie-fact__label">Премьера</span>
                  <span className="movie-fact__value">{formatDateLong(movie.releaseDate)}</span>
                </div>
                <div className="movie-fact">
                  <span className="movie-fact__label">Продолжительность</span>
                  <span className="movie-fact__value">{formatDuration(movie.duration)}</span>
                </div>
                <div className="movie-fact">
                  <span className="movie-fact__label">Возраст</span>
                  <span className="movie-fact__value">{movie.ageRating}</span>
                </div>
              </div>

              <div className="movie-fact" style={{ marginBottom: 26 }}>
                <span className="movie-fact__label">В ролях</span>
                <span className="movie-fact__value">{(movie.cast || []).join(', ')}</span>
              </div>

              <div className="movie-detail__actions">
                <FavoriteButton movieId={movie.id} />
                <a href="#showtimes" className="btn btn--primary">
                  <Ticket size={18} /> Выбрать сеанс
                </a>
              </div>

              <section className="showtime-section" id="showtimes">
                <h2 className="section-header__title" style={{ marginBottom: 6 }}>
                  <Calendar size={20} /> Доступные даты и сеансы
                </h2>
                <p className="page-subtitle" style={{ marginBottom: 18 }}>
                  Цены: обычный билет от {formatPrice(minPrice)}, VIP от {formatPrice(minVipPrice)}
                </p>

                {dates.length === 0 ? (
                  <EmptyState
                    icon={Clapperboard}
                    title="Сеансов пока нет"
                    description="Загляните позже — администратор скоро добавит расписание"
                  />
                ) : (
                  <>
                    <div className="showtime-dates">
                      {dates.map((date) => (
                        <button
                          key={date}
                          type="button"
                          className={`showtime-date ${date === activeDate ? 'showtime-date--active' : ''}`}
                          onClick={() => setSelectedDate(date)}
                        >
                          <span className="showtime-date__day">{formatShortDate(date)}</span>
                          <span className="showtime-date__weekday">{formatWeekday(date)}</span>
                        </button>
                      ))}
                    </div>

                    <div className="showtime-grid">
                      {dayShowtimes.map((showtime) => (
                        <ShowtimeCard
                          key={showtime.id}
                          showtime={showtime}
                          onSelect={(item) => router.push(`/booking/${item.id}`)}
                        />
                      ))}
                    </div>
                  </>
                )}
              </section>

              <section>
                <h2 className="section-header__title" style={{ marginBottom: 18 }}>
                  <User size={20} /> Отзывы ({reviews.length})
                </h2>

                {isAuthenticated ? (
                  <form
                    className="review-form"
                    onSubmit={handleSubmit((values) => reviewMutation.mutate(values))}
                    noValidate
                  >
                    <div className="review-form__row">
                      <Input
                        label="Ваша оценка (1–10)"
                        type="number"
                        min={1}
                        max={10}
                        error={errors.rating?.message}
                        {...register('rating')}
                      />
                      <div style={{ flex: 2 }}>
                        <Input
                          label="Комментарий"
                          textarea
                          placeholder={myReview ? 'Вы уже оставили отзыв — обновите его' : 'Поделитесь впечатлениями'}
                          error={errors.text?.message}
                          {...register('text')}
                        />
                      </div>
                    </div>
                    <Button
                      type="submit"
                      variant="primary"
                      loading={reviewMutation.isPending || isSubmitting}
                    >
                      <Send size={16} /> {myReview ? 'Обновить отзыв' : 'Отправить отзыв'}
                    </Button>
                  </form>
                ) : (
                  <p className="auth-hint">
                    <a href="/login" style={{ color: 'var(--accent-hover)' }}>
                      Войдите
                    </a>
                    , чтобы оставить отзыв о фильме.
                  </p>
                )}

                {reviews.length === 0 ? (
                  <EmptyState title="Отзывов пока нет" description="Станьте первым, кто оценит фильм" />
                ) : (
                  <div className="reviews">
                    {reviews.map((review) => (
                      <article key={review.id} className="review">
                        <div className="review__head">
                          <span className="review__author">
                            {review.userName}{' '}
                            <span className="badge badge--gold" style={{ marginLeft: 8 }}>
                              <Star size={12} /> {review.rating}
                            </span>
                          </span>
                          <span className="review__date">
                            {formatDateLong((review.updatedAt || review.createdAt || '').slice(0, 10))}
                          </span>
                        </div>
                        <p className="review__text">{review.text}</p>
                      </article>
                    ))}
                  </div>
                )}
              </section>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

export default function MovieDetailPage() {
  return (
    <Suspense fallback={<Loader text="Загружаем фильм…" />}>
      <MovieDetailPageContent />
    </Suspense>
  );
}
