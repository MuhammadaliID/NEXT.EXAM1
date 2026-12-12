'use client';

import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  Film,
  Users,
  Ticket,
  Wallet,
  CalendarClock,
  Armchair,
  ArrowRight,
} from 'lucide-react';
import StatCard from '@/components/admin/StatCard';
import { SalesChart, StatusChart, PopularList } from '@/components/admin/Charts';
import Loader from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import Badge from '@/components/ui/Badge';
import { fetchStatistics } from '@/features/statistics/statisticsApi';
import { formatPrice, formatDateTime } from '@/lib/format';

const STATUS_BADGE = {
  CONFIRMED: { label: 'Подтверждён', variant: 'success' },
  CANCELLED: { label: 'Отменён', variant: 'danger' },
  COMPLETED: { label: 'Завершён', variant: 'warning' },
};

export default function AdminDashboardPage() {
  const { data: stats, isLoading, isError } = useQuery({
    queryKey: ['statistics'],
    queryFn: fetchStatistics,
  });

  if (isLoading) {
    return <Loader text="Собираем статистику…" />;
  }

  if (isError || !stats) {
    return (
      <EmptyState
        title="Не удалось загрузить статистику"
        description="Попробуйте обновить страницу"
      />
    );
  }

  return (
    <>
      <div className="admin-toolbar">
        <h2 className="admin-toolbar__title">Сводка</h2>
        <div className="admin-toolbar__actions">
          <Link href="/admin/movies" className="btn btn--secondary btn--sm">
            <Film size={15} /> Фильмы
          </Link>
          <Link href="/admin/showtimes" className="btn btn--secondary btn--sm">
            <CalendarClock size={15} /> Сеансы
          </Link>
          <Link href="/admin/statistics" className="btn btn--primary btn--sm">
            Отчёты <ArrowRight size={15} />
          </Link>
        </div>
      </div>

      <div className="stat-grid">
        <StatCard icon={Film} label="Фильмы" value={stats.totalMovies} />
        <StatCard icon={Users} label="Пользователи" value={stats.totalUsers} tone="violet" />
        <StatCard icon={Ticket} label="Активные брони" value={stats.activeBookings} tone="success" />
        <StatCard icon={Wallet} label="Выручка" value={formatPrice(stats.totalRevenue)} tone="gold" />
        <StatCard icon={CalendarClock} label="Сеансы" value={stats.totalShowtimes} />
        <StatCard icon={Armchair} label="Всего броней" value={stats.totalBookings} tone="violet" />
      </div>

      <div className="charts-grid">
        <SalesChart data={stats.salesByDay} />
        <StatusChart data={stats.bookingsByStatus} />
      </div>

      <div className="charts-grid">
        <PopularList movies={stats.popularMovies} />

        <div className="chart-card">
          <h3 className="chart-card__title">Последние бронирования</h3>
          {stats.recentBookings.length === 0 ? (
            <EmptyState title="Бронирований пока нет" />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th>Код</th>
                    <th>Фильм</th>
                    <th>Пользователь</th>
                    <th>Сумма</th>
                    <th>Статус</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.recentBookings.map((booking) => {
                    const status = STATUS_BADGE[booking.status] || STATUS_BADGE.CONFIRMED;
                    return (
                      <tr key={booking.id}>
                        <td style={{ fontWeight: 600 }}>{booking.code}</td>
                        <td>{booking.movieTitle}</td>
                        <td>
                          <div className="user-cell">
                            <span className="user-cell__name">{booking.userName}</span>
                            <span className="user-cell__email">{booking.userEmail}</span>
                          </div>
                        </td>
                        <td>{formatPrice(booking.totalPrice)}</td>
                        <td>
                          <Badge variant={status.variant}>{status.label}</Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <p style={{ marginTop: 14, fontSize: 13, color: 'var(--text-muted)' }}>
            Обновлено: {formatDateTime(stats.recentBookings[0]?.createdAt)} ·{' '}
            <Link href="/admin/bookings" style={{ color: 'var(--accent-hover)' }}>
              все бронирования
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
