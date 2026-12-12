'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Clapperboard, Menu, X, User, LogOut, LayoutDashboard } from 'lucide-react';
import useAuth from '@/hooks/useAuth';
import useAuthStore from '@/features/auth/authStore';
import { queryClient } from '@/lib/queryClient';
import { logoutRequest } from '@/features/auth/authApi';
import { toast } from '@/features/toast/toastStore';

const LINKS = [
  { href: '/', label: 'Главная' },
  { href: '/movies', label: 'Фильмы' },
  { href: '/my-bookings', label: 'Мои билеты', auth: true },
  { href: '/favorites', label: 'Избранное', auth: true },
];

export default function Navbar() {
  const router = useRouter();
  const { isAuthenticated, isAdmin, user, hydrated, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    const refreshToken = useAuthStore.getState().refreshToken;
    try {
      if (refreshToken) await logoutRequest(refreshToken);
    } catch {
      // Локальный выход выполняется в любом случае
    }
    logout();
    queryClient.clear();
    setMenuOpen(false);
    toast.success('Вы вышли из аккаунта');
    router.push('/');
  };

  const visibleLinks = LINKS.filter((link) => !link.auth || isAuthenticated);

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link href="/" className="navbar__logo" onClick={() => setMenuOpen(false)}>
          <span className="navbar__logo-icon">
            <Clapperboard size={22} />
          </span>
          <span className="navbar__logo-text">CINEMA</span>
        </Link>

        <nav className={`navbar__links ${menuOpen ? 'navbar__links--open' : ''}`}>
          {visibleLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="navbar__link"
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </Link>
          ))}

          <div className="navbar__mobile-auth">
            {isAdmin && (
              <Link href="/admin" className="navbar__link" onClick={() => setMenuOpen(false)}>
                Админ-панель
              </Link>
            )}
            {isAuthenticated ? (
              <button type="button" className="navbar__link navbar__link--button" onClick={handleLogout}>
                Выйти
              </button>
            ) : (
              <>
                <Link href="/login" className="navbar__link" onClick={() => setMenuOpen(false)}>
                  Войти
                </Link>
                <Link href="/register" className="navbar__link" onClick={() => setMenuOpen(false)}>
                  Регистрация
                </Link>
              </>
            )}
          </div>
        </nav>

        <div className="navbar__actions">
          {hydrated && isAuthenticated ? (
            <div className="navbar__user">
              {isAdmin && (
                <Link href="/admin" className="navbar__icon-btn" title="Админ-панель">
                  <LayoutDashboard size={18} />
                </Link>
              )}
              <Link href="/profile" className="navbar__profile" title="Профиль">
                <span className="navbar__avatar">
                  <User size={16} />
                </span>
                <span className="navbar__name">{user?.name}</span>
              </Link>
              <button
                type="button"
                className="navbar__icon-btn"
                onClick={handleLogout}
                title="Выйти"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="navbar__auth">
              <Link href="/login" className="btn btn--ghost btn--sm">
                Войти
              </Link>
              <Link href="/register" className="btn btn--primary btn--sm">
                Регистрация
              </Link>
            </div>
          )}

          <button
            type="button"
            className="navbar__burger"
            onClick={() => setMenuOpen((value) => !value)}
            aria-label="Меню"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
    </header>
  );
}
