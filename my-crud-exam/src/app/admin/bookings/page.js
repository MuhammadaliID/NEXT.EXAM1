'use client';

import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import BookingTable from '@/components/admin/BookingTable';
import SearchMovies from '@/components/client/SearchMovies';
import Loader from '@/components/ui/Loader';
import { fetchAdminBookings, updateBookingStatus } from '@/features/admin/adminApi';
import useDebounce from '@/hooks/useDebounce';
import { getErrorMessage } from '@/lib/axios';
import { toast } from '@/features/toast/toastStore';

const STATUS_FILTERS = [
  { value: '', label: 'Все статусы' },
  { value: 'CONFIRMED', label: 'Подтверждённые' },
  { value: 'COMPLETED', label: 'Завершённые' },
  { value: 'CANCELLED', label: 'Отменённые' },
];

export default function AdminBookingsPage() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const debouncedSearch = useDebounce(search, 300);

  const params = {
    search: debouncedSearch || undefined,
    status: status || undefined,
  };

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['admin-bookings', params],
    queryFn: () => fetchAdminBookings(params),
  });

  const statusMutation = useMutation({
    mutationFn: ({ id, status: nextStatus }) => updateBookingStatus(id, nextStatus),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin-bookings'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['statistics'] });
      toast.success('Статус бронирования обновлён');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
    onSettled: () => setUpdatingId(null),
  });

  const handleStatusChange = (booking, nextStatus) => {
    if (nextStatus === booking.status) return;
    setUpdatingId(booking.id);
    statusMutation.mutate({ id: booking.id, status: nextStatus });
  };

  return (
    <>
      <div className="admin-toolbar">
        <h2 className="admin-toolbar__title">Бронирования ({bookings.length})</h2>
      </div>

      <div className="table-toolbar">
        <SearchMovies
          value={search}
          onChange={setSearch}
          placeholder="Поиск: код, фильм, пользователь…"
        />
        <select
          className="select"
          value={status}
          onChange={(event) => setStatus(event.target.value)}
          aria-label="Фильтр по статусу"
        >
          {STATUS_FILTERS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      {isLoading ? (
        <Loader text="Загружаем бронирования…" />
      ) : (
        <BookingTable
          bookings={bookings}
          onStatusChange={handleStatusChange}
          updatingId={updatingId}
        />
      )}
    </>
  );
}
