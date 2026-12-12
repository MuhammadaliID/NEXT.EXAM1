'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Suspense } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { ArrowLeft, Ticket } from 'lucide-react';
import Loader from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import SeatMap from '@/components/client/SeatMap';
import BookingSummary from '@/components/client/BookingSummary';
import { fetchShowtime } from '@/features/showtimes/showtimeApi';
import { createBooking } from '@/features/bookings/bookingApi';
import useAuth from '@/hooks/useAuth';
import { getErrorMessage } from '@/lib/axios';
import { toast } from '@/features/toast/toastStore';

function isSelected(list, seat) {
  return list.some((item) => item.row === seat.row && item.number === seat.number);
}

function BookingPageContent() {
  const params = useParams();
  const router = useRouter();
  const queryClient = useQueryClient();
  const showtimeId = params.showtimeId;
  const { isAuthenticated, hydrated } = useAuth();

  const [selected, setSelected] = useState([]);
  const [error, setError] = useState('');

  const { data, isLoading, isError, error: loadError } = useQuery({
    queryKey: ['showtime', showtimeId],
    queryFn: () => fetchShowtime(showtimeId),
    enabled: Boolean(showtimeId) && isAuthenticated,
  });

  useEffect(() => {
    if (hydrated && !isAuthenticated) router.replace('/login');
  }, [hydrated, isAuthenticated, router]);

  const bookingMutation = useMutation({
    mutationFn: (payload) => createBooking(payload),
    onSuccess: (booking) => {
      queryClient.invalidateQueries({ queryKey: ['showtime', showtimeId] });
      queryClient.invalidateQueries({ queryKey: ['showtimes'] });
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      setSelected([]);
      toast.success(`Билет оформлен! Код брони ${booking.code}`);
      router.push('/my-bookings');
    },
    onError: (mutationError) => {
      const message = getErrorMessage(mutationError);
      setError(message);
      toast.error(message);
      if (mutationError?.response?.status === 409) {
        queryClient.invalidateQueries({ queryKey: ['showtime', showtimeId] });
      }
    },
  });

  const handleToggle = (seat) => {
    if (seat.occupied) return;
    setError('');
    setSelected((current) =>
      isSelected(current, seat)
        ? current.filter((item) => !(item.row === seat.row && item.number === seat.number))
        : [...current, { row: seat.row, number: seat.number, isVip: seat.isVip }]
    );
  };

  const handleConfirm = () => {
    if (selected.length === 0) return;
    setError('');
    bookingMutation.mutate({
      showtimeId,
      seats: selected.map((item) => ({ row: item.row, number: item.number })),
    });
  };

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
        <Loader text="Загружаем схему зала…" />
      </>
    );
  }

  if (isError || !data) {
    return (
      <>
        <main className="page">
          <div className="container">
            <EmptyState
              title="Сеанс не найден"
              description={loadError?.response?.data?.message || 'Возможно, сеанс был отменён'}
              action={
                <button type="button" className="btn btn--primary" onClick={() => router.push('/movies')}>
                  К каталогу
                </button>
              }
            />
          </div>
        </main>
      </>
    );
  }

  const { showtime, seats } = data;

  return (
    <>
      <main className="page">
        <div className="container">
          <button type="button" className="btn btn--ghost btn--sm" onClick={() => router.back()}>
            <ArrowLeft size={16} /> Назад
          </button>

          <h1 className="page-title" style={{ marginTop: 20 }}>
            Выбор мест
          </h1>
          <p className="page-subtitle">
            {showtime.movieTitle} · {showtime.hallName}
          </p>

          <div className="booking-layout">
            <div className="booking-panel">
              <h2 className="booking-panel__title">Схема зала</h2>
              <SeatMap
                seats={seats}
                selected={selected}
                onToggle={handleToggle}
                disabled={bookingMutation.isPending}
              />
            </div>

            <BookingSummary
              showtime={showtime}
              selectedSeats={selected}
              onConfirm={handleConfirm}
              loading={bookingMutation.isPending}
              error={error}
            />
          </div>

          <p
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              color: 'var(--text-muted)',
              fontSize: 13.5,
              marginTop: 24,
            }}
          >
            <Ticket size={15} /> Оплата не требуется: бронь фиксирует места, а билет с QR-кодом
            появится в разделе «Мои билеты».
          </p>
        </div>
      </main>
    </>
  );
}

export default function BookingPage() {
  return (
    <Suspense fallback={<Loader text="Загружаем сеанс…" />}>
      <BookingPageContent />
    </Suspense>
  );
}
