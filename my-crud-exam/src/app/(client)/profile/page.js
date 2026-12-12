'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { User, Mail, ShieldCheck, Calendar, Ticket, Heart, LogOut, Star } from 'lucide-react';
import Loader from '@/components/ui/Loader';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import useAuth from '@/hooks/useAuth';
import { fetchMyBookings } from '@/features/bookings/bookingApi';
import { formatDateLong } from '@/lib/format';

export default function ProfilePage() {
  const router = useRouter();
  const { user, isAuthenticated, hydrated, logout } = useAuth();

  const { data: bookings = [], isLoading } = useQuery({
    queryKey: ['bookings'],
    queryFn: fetchMyBookings,
    enabled: isAuthenticated,
  });

  if (!hydrated || (hydrated && !isAuthenticated)) {
    return (
      <>
        <Loader text="Проверяем авторизацию…" />
      </>
    );
  }

  const active = bookings.filter((item) => item.status === 'CONFIRMED').length;
  const cancelled = bookings.filter((item) => item.status === 'CANCELLED').length;
  const total = bookings.reduce((sum, item) => sum + (item.status === 'CANCELLED' ? 0 : item.totalPrice), 0);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <>
      <main className="page">
        <div className="container">
          <h1 className="page-title">Профиль</h1>
          <p className="page-subtitle">Личные данные и статистика ваших визитов</p>

          <div className="booking-layout" style={{ alignItems: 'start' }}>
            <div className="booking-panel">
              <h2 className="booking-panel__title">
                <User size={18} /> Аккаунт
              </h2>

              <div className="movie-facts">
                <div className="movie-fact">
                  <span className="movie-fact__label">
                    <User size={14} /> Имя
                  </span>
                  <span className="movie-fact__value">{user?.name}</span>
                </div>
                <div className="movie-fact">
                  <span className="movie-fact__label">
                    <Mail size={14} /> Email
                  </span>
                  <span className="movie-fact__value">{user?.email}</span>
                </div>
                <div className="movie-fact">
                  <span className="movie-fact__label">
                    <ShieldCheck size={14} /> Роль
                  </span>
                  <span className="movie-fact__value">
                    {user?.role === 'ADMIN' ? 'Администратор' : 'Пользователь'}
                  </span>
                </div>
                <div className="movie-fact">
                  <span className="movie-fact__label">
                    <Calendar size={14} /> Регистрация
                  </span>
                  <span className="movie-fact__value">
                    {formatDateLong((user?.createdAt || '').slice(0, 10))}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 8 }}>
                <Link href="/my-bookings" className="btn btn--primary">
                  <Ticket size={17} /> Мои билеты
                </Link>
                <Link href="/favorites" className="btn btn--secondary">
                  <Heart size={17} /> Избранное
                </Link>
                <Button variant="ghost" onClick={handleLogout}>
                  <LogOut size={17} /> Выйти
                </Button>
              </div>
            </div>

            <div className="booking-panel">
              <h2 className="booking-panel__title">
                <Star size={18} /> Статистика
              </h2>

              {isLoading ? (
                <Loader text="Считаем…" />
              ) : (
                <div className="movie-facts">
                  <div className="movie-fact">
                    <span className="movie-fact__label">Всего броней</span>
                    <span className="movie-fact__value">{bookings.length}</span>
                  </div>
                  <div className="movie-fact">
                    <span className="movie-fact__label">Активных</span>
                    <span className="movie-fact__value" style={{ color: 'var(--success)' }}>
                      {active}
                    </span>
                  </div>
                  <div className="movie-fact">
                    <span className="movie-fact__label">Отменено</span>
                    <span className="movie-fact__value" style={{ color: 'var(--danger)' }}>
                      {cancelled}
                    </span>
                  </div>
                  <div className="movie-fact">
                    <span className="movie-fact__label">Потрачено</span>
                    <span className="movie-fact__value">{new Intl.NumberFormat('ru-RU').format(total)} ₽</span>
                  </div>
                </div>
              )}

              <div style={{ marginTop: 16, display: 'flex', gap: 8, alignItems: 'center' }}>
                <Badge variant={user?.role === 'ADMIN' ? 'gold' : 'default'}>
                  {user?.role === 'ADMIN' ? 'Администратор' : 'Стандартный аккаунт'}
                </Badge>
                {user?.role === 'ADMIN' && (
                  <Link href="/admin" className="btn btn--secondary btn--sm">
                    Открыть админ-панель
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
