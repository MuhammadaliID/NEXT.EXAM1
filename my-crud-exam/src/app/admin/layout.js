'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/admin/Sidebar';
import AdminHeader from '@/components/admin/AdminHeader';
import Loader from '@/components/ui/Loader';
import useAuth from '@/hooks/useAuth';

export default function AdminLayout({ children }) {
  const router = useRouter();
  const { isAuthenticated, isAdmin, hydrated } = useAuth();

  useEffect(() => {
    if (hydrated && (!isAuthenticated || !isAdmin)) router.replace('/login');
  }, [hydrated, isAuthenticated, isAdmin, router]);

  const guardText = !hydrated
    ? 'Загружаем панель управления…'
    : 'Доступ только для администраторов…';

  return (
    <div className="admin-shell">
      <Sidebar />
      <div className="admin-main">
        <AdminHeader />
        <div className="admin-content">{children}</div>
      </div>
      {(!hydrated || !isAuthenticated || !isAdmin) && (
        <div className="admin-guard" role="status">
          <Loader text={guardText} />
        </div>
      )}
    </div>
  );
}
