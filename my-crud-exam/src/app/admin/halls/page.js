'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Plus, Trash2, AlertTriangle } from 'lucide-react';
import HallTable from '@/components/admin/HallTable';
import HallForm from '@/components/admin/HallForm';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import Loader from '@/components/ui/Loader';
import { fetchHalls, createHall, updateHall, deleteHall } from '@/features/halls/hallApi';
import { getErrorMessage } from '@/lib/axios';
import { toast } from '@/features/toast/toastStore';

export default function AdminHallsPage() {
  const queryClient = useQueryClient();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState('');
  const [deleting, setDeleting] = useState(null);

  const { data: halls = [], isLoading } = useQuery({
    queryKey: ['halls'],
    queryFn: fetchHalls,
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ['halls'] });

  const saveMutation = useMutation({
    mutationFn: ({ id, payload }) => (id ? updateHall(id, payload) : createHall(payload)),
    onSuccess: (_data, variables) => {
      invalidate();
      setFormOpen(false);
      setEditing(null);
      setFormError('');
      toast.success(variables.id ? 'Зал обновлён' : 'Зал создан');
    },
    onError: (error) => setFormError(getErrorMessage(error)),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteHall,
    onSuccess: () => {
      invalidate();
      setDeleting(null);
      toast.success('Зал удалён');
    },
    onError: (error) => {
      toast.error(getErrorMessage(error));
      setDeleting(null);
    },
  });

  const totalSeats = halls.reduce((sum, hall) => sum + hall.rows * hall.seatsPerRow, 0);

  return (
    <>
      <div className="admin-toolbar">
        <h2 className="admin-toolbar__title">
          Залы ({halls.length}) · {totalSeats} мест
        </h2>
        <div className="admin-toolbar__actions">
          <button
            type="button"
            className="btn btn--primary btn--sm"
            onClick={() => {
              setEditing(null);
              setFormError('');
              setFormOpen(true);
            }}
          >
            <Plus size={16} /> Создать зал
          </button>
        </div>
      </div>

      {isLoading ? (
        <Loader text="Загружаем залы…" />
      ) : (
        <HallTable
          halls={halls}
          onEdit={(hall) => {
            setEditing(hall);
            setFormError('');
            setFormOpen(true);
          }}
          onDelete={setDeleting}
        />
      )}

      {formOpen && (
        <HallForm
          hall={editing}
          submitting={saveMutation.isPending}
          serverError={formError}
          onClose={() => {
            setFormOpen(false);
            setFormError('');
          }}
          onSubmit={(payload) => saveMutation.mutate({ id: editing?.id, payload })}
        />
      )}

      {deleting && (
        <Modal title="Удалить зал?" onClose={() => setDeleting(null)} width="small">
          <p style={{ color: 'var(--text-soft)', fontSize: 14.5, lineHeight: 1.6 }}>
            <AlertTriangle size={16} style={{ color: 'var(--accent)', verticalAlign: '-3px' }} />{' '}
            Зал «{deleting.name}» и его схема мест будут удалены. Сеансы этого зала удалятся тоже —
            но только если по ним нет бронирований.
          </p>
          <div className="admin-form__actions">
            <Button variant="ghost" onClick={() => setDeleting(null)}>
              Отмена
            </Button>
            <Button
              variant="danger"
              loading={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate(deleting.id)}
            >
              <Trash2 size={16} /> Удалить
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}
