'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

const showtimeSchema = z.object({
  movieId: z.string().min(1, 'Выберите фильм'),
  hallId: z.string().min(1, 'Выберите зал'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Формат: ГГГГ-ММ-ДД'),
  time: z.string().regex(/^\d{2}:\d{2}$/, 'Формат: ЧЧ:ММ'),
  price: z.coerce.number().min(1, 'Цена должна быть больше 0').max(100000),
  vipPrice: z.coerce.number().min(1, 'Цена VIP должна быть больше 0').max(100000),
});

export default function ShowtimeForm({
  showtime,
  movies,
  halls,
  submitting,
  serverError,
  onSubmit,
  onClose,
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(showtimeSchema),
    defaultValues: {
      movieId: showtime?.movieId || '',
      hallId: showtime?.hallId || '',
      date: showtime?.date || '',
      time: showtime?.time || '',
      price: showtime?.price ?? 450,
      vipPrice: showtime?.vipPrice ?? 750,
    },
  });

  return (
    <Modal
      title={showtime ? 'Редактировать сеанс' : 'Новый сеанс'}
      onClose={onClose}
      width="medium"
    >
      {serverError && <p className="form-error">{serverError}</p>}

      <form className="admin-form" onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className="form-grid">
          <div className="form-grid--full">
            <label className="field__label" htmlFor="showtime-movie">
              Фильм
            </label>
            <select id="showtime-movie" className="field__control select" {...register('movieId')}>
              <option value="">— выберите фильм —</option>
              {movies.map((movie) => (
                <option key={movie.id} value={movie.id}>
                  {movie.title} ({movie.duration} мин)
                </option>
              ))}
            </select>
            {errors.movieId && <span className="field__error">{errors.movieId.message}</span>}
          </div>

          <div className="form-grid--full">
            <label className="field__label" htmlFor="showtime-hall">
              Зал
            </label>
            <select id="showtime-hall" className="field__control select" {...register('hallId')}>
              <option value="">— выберите зал —</option>
              {halls.map((hall) => (
                <option key={hall.id} value={hall.id}>
                  {hall.name} ({hall.rows}×{hall.seatsPerRow})
                </option>
              ))}
            </select>
            {errors.hallId && <span className="field__error">{errors.hallId.message}</span>}
          </div>

          <Input
            label="Дата"
            type="date"
            error={errors.date?.message}
            {...register('date')}
          />
          <Input
            label="Время начала"
            type="time"
            error={errors.time?.message}
            {...register('time')}
          />
          <Input
            label="Цена обычного билета, ₽"
            type="number"
            min={1}
            error={errors.price?.message}
            {...register('price')}
          />
          <Input
            label="Цена VIP-места, ₽"
            type="number"
            min={1}
            error={errors.vipPrice?.message}
            {...register('vipPrice')}
          />
        </div>

        <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 6 }}>
          Пересечения сеансов по времени в одном зале проверяются автоматически.
          {showtime && ' При активных бронированиях можно менять только цены.'}
        </p>

        <div className="admin-form__actions">
          <Button variant="ghost" type="button" onClick={onClose}>
            Отмена
          </Button>
          <Button variant="primary" type="submit" loading={submitting}>
            {showtime ? 'Сохранить' : 'Добавить сеанс'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
