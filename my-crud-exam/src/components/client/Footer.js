'use client';

import Link from 'next/link';
import { Clapperboard, Mail } from 'lucide-react';

const YEAR = new Date().getFullYear();

function Copyright() {
  return <span>© {YEAR} CINEMA. Учебный проект.</span>;
}

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div className="footer__brand">
          <span className="navbar__logo-icon">
            <Clapperboard size={20} />
          </span>
          <div>
            <p className="footer__title">CINEMA</p>
            <p className="footer__subtitle">Система бронирования билетов</p>
          </div>
        </div>

        <div className="footer__links">
          <Link href="/movies">Фильмы</Link>
          <Link href="/my-bookings">Мои билеты</Link>
          <Link href="/favorites">Избранное</Link>
          <Link href="/profile">Профиль</Link>
        </div>

        <div className="footer__contact">
          <Mail size={16} />
          <span>support@cinema.ru</span>
        </div>
      </div>
      <div className="container footer__bottom">
        <Copyright />
      </div>
    </footer>
  );
}
