'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  Film,
  CalendarClock,
  Armchair,
  Ticket,
  Users,
  BarChart3,
  Clapperboard,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import useAuth from '@/hooks/useAuth';

const LINKS = [
  { href: '/admin', label: 'Обзор', icon: LayoutDashboard, exact: true },
  { href: '/admin/movies', label: 'Фильмы', icon: Film },
  { href: '/admin/showtimes', label: 'Расписание', icon: CalendarClock },
  { href: '/admin/halls', label: 'Залы', icon: Armchair },
  { href: '/admin/bookings', label: 'Бронирования', icon: Ticket },
  { href: '/admin/users', label: 'Пользователи', icon: Users },
  { href: '/admin/statistics', label: 'Статистика', icon: BarChart3 },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  return (
    <aside className="admin-sidebar">
      <div className="admin-sidebar__brand">
        <span className="navbar__logo-icon">
          <Clapperboard size={18} />
        </span>
        <span className="admin-sidebar__brand-text">
          CINEMA<span>.</span>
        </span>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
        {LINKS.map((link) => {
          const Icon = link.icon;
          const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`admin-sidebar__link ${active ? 'admin-sidebar__link--active' : ''}`}
            >
              <Icon size={18} /> {link.label}
            </Link>
          );
        })}
      </nav>

      <div className="admin-sidebar__footer">
        <Link href="/" className="admin-sidebar__link">
          <ExternalLink size={18} /> На сайт
        </Link>
        <button type="button" className="admin-sidebar__link" onClick={handleLogout} style={{ width: '100%', border: 'none', background: 'none', cursor: 'pointer', textAlign: 'left' }}>
          <LogOut size={18} /> Выйти
        </button>
      </div>
    </aside>
  );
}
