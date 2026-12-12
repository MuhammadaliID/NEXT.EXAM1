'use client';

import { useQuery } from '@tanstack/react-query';
import { Film, Users, Ticket, Wallet, CalendarClock, Activity } from 'lucide-react';
import StatCard from '@/components/admin/StatCard';
import { SalesChart, StatusChart, PopularList } from '@/components/admin/Charts';
import Loader from '@/components/ui/Loader';
import EmptyState from '@/components/ui/EmptyState';
import { fetchStatistics } from '@/features/statistics/statisticsApi';
import { formatPrice } from '@/lib/format';

export default function AdminStatisticsPage() {
  const { data: stats, isLoading, isError } = useQuery({
    queryKey: ['statistics'],
    queryFn: fetchStatistics,
  });

  if (isLoading) return <Loader text="Готовим отчёты…" />;
  if (isError || !stats) {
    return <EmptyState title="Не удалось загрузить статистику" description="Попробуйте позже" />;
  }

  const averageCheck = stats.activeBookings
    ? Math.round(stats.totalRevenue / stats.activeBookings)
    : 0;

  return (
    <>
      <div className="admin-toolbar">
        <h2 className="admin-toolbar__title">Отчёты</h2>
      </div>

      <div className="stat-grid">
        <StatCard icon={Wallet} label="Общая выручка" value={formatPrice(stats.totalRevenue)} tone="gold" />
        <StatCard icon={Activity} label="Средний чек" value={formatPrice(averageCheck)} tone="success" />
        <StatCard icon={Ticket} label="Активные брони" value={stats.activeBookings} />
        <StatCard icon={Film} label="Фильмы" value={stats.totalMovies} tone="violet" />
        <StatCard icon={Users} label="Пользователи" value={stats.totalUsers} />
        <StatCard icon={CalendarClock} label="Сеансы" value={stats.totalShowtimes} tone="success" />
      </div>

      <div className="charts-grid">
        <SalesChart data={stats.salesByDay} />
        <StatusChart data={stats.bookingsByStatus} />
      </div>

      <div className="charts-grid">
        <PopularList movies={stats.popularMovies} />

        <div className="chart-card">
          <h3 className="chart-card__title">Итоги</h3>
          <div className="popular-list">
            <div className="popular-item">
              <div className="popular-item__info">
                <div className="popular-item__title">Всего бронирований</div>
                <div className="popular-item__bar">
                  <div className="popular-item__bar-fill" style={{ width: '100%' }} />
                </div>
              </div>
              <span className="popular-item__count">{stats.totalBookings}</span>
            </div>
            {stats.bookingsByStatus.map((item) => (
              <div key={item.status} className="popular-item">
                <div className="popular-item__info">
                  <div className="popular-item__title">{item.status}</div>
                  <div className="popular-item__bar">
                    <div
                      className="popular-item__bar-fill"
                      style={{
                        width: `${stats.totalBookings ? (item.count / stats.totalBookings) * 100 : 0}%`,
                      }}
                    />
                  </div>
                </div>
                <span className="popular-item__count">{item.count}</span>
              </div>
            ))}
            <div className="popular-item">
              <div className="popular-item__info">
                <div className="popular-item__title">Заполняемость мест (по брони)</div>
                <div className="popular-item__bar">
                  <div
                    className="popular-item__bar-fill"
                    style={{
                      width: `${Math.min(100, stats.totalShowtimes ? (stats.activeBookings / stats.totalShowtimes) * 10 : 0)}%`,
                    }}
                  />
                </div>
              </div>
              <span className="popular-item__count">
                {stats.totalShowtimes ? (stats.activeBookings / stats.totalShowtimes).toFixed(1) : 0} бр./сеанс
              </span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
