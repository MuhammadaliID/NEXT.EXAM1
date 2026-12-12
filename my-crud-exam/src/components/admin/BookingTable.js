'use client';

import EmptyState from '@/components/ui/EmptyState';
import Badge from '@/components/ui/Badge';
import { formatPrice, formatDateLong, formatDateTime } from '@/lib/format';

const STATUS_META = {
  CONFIRMED: { label: 'Подтверждён', variant: 'success' },
  CANCELLED: { label: 'Отменён', variant: 'danger' },
  COMPLETED: { label: 'Завершён', variant: 'warning' },
};

const STATUS_OPTIONS = ['CONFIRMED', 'CANCELLED', 'COMPLETED'];

export default function BookingTable({ bookings, loading, onStatusChange, updatingId }) {
  if (!loading && bookings.length === 0) {
    return <EmptyState title="Бронирования не найдены" description="Измените фильтры поиска" />;
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Код</th>
            <th>Фильм и сеанс</th>
            <th>Пользователь</th>
            <th>Места</th>
            <th>Сумма</th>
            <th>Статус</th>
            <th>Создано</th>
            <th style={{ textAlign: 'right' }}>Изменить статус</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => {
            const meta = STATUS_META[booking.status] || STATUS_META.CONFIRMED;
            return (
              <tr key={booking.id}>
                <td style={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{booking.code}</td>
                <td>
                  <div style={{ fontWeight: 600 }}>{booking.movieTitle}</div>
                  <div style={{ fontSize: 12.5, color: 'var(--text-muted)' }}>
                    {formatDateLong(booking.date)} · {booking.time} · {booking.hallName}
                  </div>
                </td>
                <td>
                  <div className="user-cell">
                    <span className="user-cell__name">{booking.userName}</span>
                    <span className="user-cell__email">{booking.userEmail}</span>
                  </div>
                </td>
                <td style={{ whiteSpace: 'nowrap' }}>
                  {(booking.seats || []).map((seat) => `${seat.row}р/${seat.number}`).join(', ')}
                </td>
                <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                  {formatPrice(booking.totalPrice)}
                </td>
                <td>
                  <Badge variant={meta.variant}>{meta.label}</Badge>
                </td>
                <td style={{ whiteSpace: 'nowrap', fontSize: 12.5, color: 'var(--text-muted)' }}>
                  {formatDateTime(booking.createdAt)}
                </td>
                <td>
                  <div className="table__actions">
                    <select
                      className="select"
                      value={booking.status}
                      disabled={updatingId === booking.id}
                      onChange={(event) => onStatusChange(booking, event.target.value)}
                      aria-label={`Статус брони ${booking.code}`}
                    >
                      {STATUS_OPTIONS.map((status) => (
                        <option key={status} value={status}>
                          {(STATUS_META[status] || {}).label}
                        </option>
                      ))}
                    </select>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
