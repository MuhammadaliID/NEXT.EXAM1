'use client';

import Link from 'next/link';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QRCodeSVG } from 'qrcode.react';
import { Ticket, XCircle, Film } from 'lucide-react';
import Loader from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import Badge from '@/components/ui/Badge';
import { fetchMyBookings, cancelBooking } from '@/features/bookings/bookingApi';
import { formatPrice, formatDateLong, formatDateTime } from '@/lib/format';
import { getErrorMessage } from '@/lib/axios';
import { toast } from '@/features/toast/toastStore';
import useAuth from '@/hooks/useAuth';

const STATUS_MAP = {
  CONFIRMED: { label: 'Подтверждён', variant: 'success' },
  CANCELLED: { label: 'Отменён', variant: 'danger' },
  COMPLETED: { label: 'Завершён', variant: 'default' },
};

function ticketPayload(booking) {
  return [
    'CINEMA-TICKET',
    booking.code,
    booking.movieTitle,
    `${booking.date} ${booking.time}`,
    booking.hallName,
    booking.seats.map((seat) => `${seat.row}r-${seat.number}s`).join(','),
  ].join('|');
}

export default function MyBookingsPage() {
  const queryClient = useQueryClient();
  const { isAuthenticated, hydrated } = useAuth();

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['bookings'],
    queryFn: fetchMyBookings,
    enabled: isAuthenticated,
  });

  const cancelMutation = useMutation({
    mutationFn: cancelBooking,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bookings'] });
      queryClient.invalidateQueries({ queryKey: ['showtimes'] });
      toast.success('Бронирование отменено, места снова свободны');
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  });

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
        <Loader text="Загружаем ваши билеты…" />
      </>
    );
  }

  return (
    <>
      <main className="page">
        <div className="container">
          <h1 className="page-title">Мои билеты</h1>
          <p className="page-subtitle">
            Покажите QR-код на входе. Отменить бронирование можно до начала сеанса.
          </p>

          {bookings.length === 0 ? (
            <EmptyState
              icon={Ticket}
              title="Билетов пока нет"
              description="Выберите фильм и удобные места — билет появится здесь сразу после бронирования"
              action={
                <Link href="/movies" className="btn btn--primary">
                  Выбрать фильм
                </Link>
              }
            />
          ) : (
            <div className="ticket-list">
              {bookings.map((booking) => {
                const status = STATUS_MAP[booking.status] || STATUS_MAP.CONFIRMED;
                const canCancel = booking.status === 'CONFIRMED';

                return (
                  <article key={booking.id} className="ticket">
                    <div className="ticket__main">
                      <div className="ticket__head">
                        <h3 className="ticket__title">{booking.movieTitle}</h3>
                        <Badge variant={status.variant}>{status.label}</Badge>
                      </div>

                      <div className="ticket__grid">
                        <div className="ticket__item">
                          <span>Дата</span>
                          <strong>{formatDateLong(booking.date)}</strong>
                        </div>
                        <div className="ticket__item">
                          <span>Время</span>
                          <strong>{booking.time}</strong>
                        </div>
                        <div className="ticket__item">
                          <span>Зал</span>
                          <strong>{booking.hallName}</strong>
                        </div>
                        <div className="ticket__item">
                          <span>Сумма</span>
                          <strong>{formatPrice(booking.totalPrice)}</strong>
                        </div>
                      </div>

                      <div className="ticket__seats">
                        {booking.seats.map((seat) => (
                          <span
                            key={`${seat.row}-${seat.number}`}
                            className="ticket__seat"
                          >
                            {seat.row} ряд · место {seat.number}
                          </span>
                        ))}
                      </div>

                      <div className="ticket__actions">
                        {canCancel ? (
                          <button
                            type="button"
                            className="btn btn--danger btn--sm"
                            onClick={() => cancelMutation.mutate(booking.id)}
                            disabled={cancelMutation.isPending}
                          >
                            <XCircle size={15} /> Отменить
                          </button>
                        ) : (
                          <span className="ticket__code">
                            Оформлен: {formatDateTime(booking.createdAt)}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="ticket__side">
                      <div className="ticket__qr">
                        <QRCodeSVG
                          value={ticketPayload(booking)}
                          size={116}
                          level="M"
                          bgColor="#ffffff"
                          fgColor="#0a0a0c"
                        />
                      </div>
                      <span className="ticket__code">{booking.code}</span>
                      <span className="ticket__code">
                        <Film size={12} style={{ display: 'inline' }} />
                      </span>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
