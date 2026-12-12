'use client';

import { usePathname, useRouter } from 'next/navigation';
import { LogOut } from 'lucide-react';
import useAuth from '@/hooks/useAuth';

const TITLES = {
  '/admin': 'Обзор кинотеатра',
  '/admin/movies': 'Управление фильмами',
  '/admin/showtimes': 'Расписание сеансов',
  '/admin/halls': 'Залы и схемы мест',
  '/admin/bookings': 'Бронирования',
  '/admin/users': 'Пользователи',
  '/admin/statistics': 'Статистика и отчёты',
};

export default function AdminHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuth();

  const title = TITLES[pathname] || 'Админ-панель';

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <header className="admin-header">
      <h1 className="admin-header__title">{title}</h1>
      <div className="admin-header__user">
        <div style={{ textAlign: 'right', lineHeight: 1.3 }}>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{user?.name}</div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{user?.email}</div>
        </div>
        <span
          aria-hidden="true"
          style={{
            display: 'grid',
            placeItems: 'center',
            width: 36,
            height: 36,
            borderRadius: '50%',
            background: 'var(--accent-soft)',
            color: 'var(--accent-hover)',
            fontWeight: 700,
            fontSize: 15,
          }}
        >
          {(user?.name || 'A').charAt(0).toUpperCase()}
        </span>
        <button type="button" className="icon-btn" onClick={handleLogout} aria-label="Выйти">
          <LogOut size={17} />
        </button>
      </div>
    </header>
  );
}
