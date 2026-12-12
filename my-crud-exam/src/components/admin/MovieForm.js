'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ImagePlus } from 'lucide-react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { uploadPoster } from '@/features/movies/movieApi';
import { resolvePosterUrl, getErrorMessage } from '@/lib/axios';
import { toast } from '@/features/toast/toastStore';

const movieSchema = z.object({
  title: z.string().trim().min(1, 'Укажите название').max(150),
  description: z.string().trim().min(1, 'Укажите описание').max(3000),
  genresText: z.string().trim().min(1, 'Укажите жанры через запятую'),
  duration: z.coerce.number().int().min(1, 'Минимум 1 минута').max(600),
  ageRating: z.string().trim().regex(/^\d{1,2}\+$/, 'Формат: 6+, 12+, 16+, 18+'),
  rating: z.coerce.number().min(0, 'Минимум 0').max(10, 'Максимум 10'),
  director: z.string().trim().min(1, 'Укажите режиссёра').max(120),
  castText: z.string().trim().min(1, 'Укажите актёров через запятую'),
  releaseDate: z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/, 'Формат: ГГГГ-ММ-ДД'),
});

const toList = (value) =>
  value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);

export default function MovieForm({ movie, submitting, serverError, onSubmit, onClose }) {
  const [poster, setPoster] = useState(movie?.poster || '');
  const [uploading, setUploading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(movieSchema),
    defaultValues: {
      title: movie?.title || '',
      description: movie?.description || '',
      genresText: (movie?.genres || []).join(', '),
      duration: movie?.duration || 90,
      ageRating: movie?.ageRating || '12+',
      rating: movie?.rating ?? 7.5,
      director: movie?.director || '',
      castText: (movie?.cast || []).join(', '),
      releaseDate: movie?.releaseDate || '',
    },
  });

  const handleFile = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadPoster(file);
      setPoster(url);
      toast.success('Постер загружен');
    } catch (error) {
      toast.error(getErrorMessage(error));
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const submit = (values) => {
    onSubmit({
      title: values.title,
      description: values.description,
      genres: toList(values.genresText),
      duration: Number(values.duration),
      ageRating: values.ageRating,
      rating: Number(values.rating),
      director: values.director,
      cast: toList(values.castText),
      releaseDate: values.releaseDate,
      poster,
    });
  };

  return (
    <Modal title={movie ? 'Редактировать фильм' : 'Новый фильм'} onClose={onClose} width="large">
      {serverError && <p className="form-error">{serverError}</p>}

      <form className="admin-form" onSubmit={handleSubmit(submit)} noValidate>
        <div className="poster-upload">
          <div className="poster-upload__preview" style={{ overflow: 'hidden' }}>
            {poster ? (
              <img
                src={resolvePosterUrl(poster)}
                alt="Постер"
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              <div className="poster-upload__placeholder">
                <ImagePlus size={22} />
                <span>Постер</span>
              </div>
            )}
          </div>
          <div style={{ flex: 1 }}>
            <label className="btn btn--secondary" style={{ display: 'inline-flex', cursor: 'pointer' }}>
              {uploading ? 'Загрузка…' : 'Загрузить постер'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                onChange={handleFile}
                disabled={uploading}
                style={{ display: 'none' }}
              />
            </label>
            <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 10 }}>
              jpg, png, webp или gif, до 3 МБ. Можно оставить пустым — появится заглушка.
            </p>
          </div>
        </div>

        <div className="form-grid">
          <Input
            label="Название"
            placeholder="Дюна: Часть вторая"
            error={errors.title?.message}
            {...register('title')}
          />
          <Input
            label="Режиссёр"
            placeholder="Денис Вильнёв"
            error={errors.director?.message}
            {...register('director')}
          />
          <Input
            label="Жанры (через запятую)"
            placeholder="Фантастика, Приключения"
            error={errors.genresText?.message}
            {...register('genresText')}
          />
          <Input
            label="Актёры (через запятую)"
            placeholder="Тимоти Шаламе, Зендея"
            error={errors.castText?.message}
            {...register('castText')}
          />
          <Input
            label="Продолжительность (мин)"
            type="number"
            min={1}
            max={600}
            error={errors.duration?.message}
            {...register('duration')}
          />
          <Input
            label="Возрастной рейтинг"
            placeholder="16+"
            error={errors.ageRating?.message}
            {...register('ageRating')}
          />
          <Input
            label="Рейтинг (0–10)"
            type="number"
            step="0.1"
            min={0}
            max={10}
            error={errors.rating?.message}
            {...register('rating')}
          />
          <Input
            label="Дата премьеры"
            type="date"
            error={errors.releaseDate?.message}
            {...register('releaseDate')}
          />
          <div className="form-grid--full">
            <Input
              label="Описание"
              textarea
              rows={4}
              placeholder="Краткое описание сюжета…"
              error={errors.description?.message}
              {...register('description')}
            />
          </div>
        </div>

        <div className="admin-form__actions">
          <Button variant="ghost" onClick={onClose} type="button">
            Отмена
          </Button>
          <Button variant="primary" type="submit" loading={submitting}>
            {movie ? 'Сохранить изменения' : 'Добавить фильм'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
