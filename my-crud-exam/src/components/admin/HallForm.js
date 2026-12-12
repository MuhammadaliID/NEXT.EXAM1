'use client';

import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';

const hallSchema = z.object({
  name: z.string().trim().min(1, 'Укажите название зала').max(60),
  rows: z.coerce.number().int().min(1, 'Минимум 1 ряд').max(30),
  seatsPerRow: z.coerce.number().int().min(1, 'Минимум 1 место').max(40),
  vipRowsText: z
    .string()
    .trim()
    .refine(
      (value) =>
        value === '' ||
        value.split(',').every((part) => {
          const number = Number(part.trim());
          return part.trim() !== '' && Number.isInteger(number) && number >= 1;
        }),
      'Перечислите номера рядов через запятую (например: 4, 5)'
    ),
});

function parseVipRows(value, rows) {
  return value
    .split(',')
    .map((part) => Number(part.trim()))
    .filter((number) => Number.isInteger(number) && number >= 1 && number <= rows);
}

export default function HallForm({ hall, submitting, serverError, onSubmit, onClose }) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(hallSchema),
    defaultValues: {
      name: hall?.name || '',
      rows: hall?.rows || 8,
      seatsPerRow: hall?.seatsPerRow || 10,
      vipRowsText: (hall?.vipRows || []).join(', '),
    },
  });

  const rows = Number(useWatch({ control, name: 'rows' })) || 1;
  const seatsPerRow = Number(useWatch({ control, name: 'seatsPerRow' })) || 0;
  const vipRowsText = useWatch({ control, name: 'vipRowsText' }) || '';

  const submit = (values) => {
    onSubmit({
      name: values.name,
      rows: Number(values.rows),
      seatsPerRow: Number(values.seatsPerRow),
      vipRows: parseVipRows(values.vipRowsText, Number(values.rows)),
    });
  };

  return (
    <Modal title={hall ? 'Редактировать зал' : 'Новый зал'} onClose={onClose} width="medium">
      {serverError && <p className="form-error">{serverError}</p>}

      <form className="admin-form" onSubmit={handleSubmit(submit)} noValidate>
        <div className="form-grid">
          <div className="form-grid--full">
            <Input
              label="Название зала"
              placeholder="Зал «Большой»"
              error={errors.name?.message}
              {...register('name')}
            />
          </div>
          <Input
            label="Количество рядов"
            type="number"
            min={1}
            max={30}
            error={errors.rows?.message}
            {...register('rows')}
          />
          <Input
            label="Мест в ряду"
            type="number"
            min={1}
            max={40}
            error={errors.seatsPerRow?.message}
            {...register('seatsPerRow')}
          />
          <div className="form-grid--full">
            <Input
              label="VIP-ряды (через запятую)"
              placeholder="например: 6, 7"
              error={errors.vipRowsText?.message}
              {...register('vipRowsText')}
            />
          </div>
        </div>

        <div className="checkbox-row">
          Всего мест: <strong style={{ color: 'var(--text)' }}>{rows * seatsPerRow}</strong>
          <span style={{ color: 'var(--gold)' }}>
            · VIP: {parseVipRows(vipRowsText, rows).length * seatsPerRow} мест
          </span>
        </div>

        <p style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
          Изменение схемы зала (ряды, места, VIP) заблокировано, если по нему есть активные
          бронирования.
        </p>

        <div className="admin-form__actions">
          <Button variant="ghost" type="button" onClick={onClose}>
            Отмена
          </Button>
          <Button variant="primary" type="submit" loading={submitting}>
            {hall ? 'Сохранить' : 'Создать зал'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
