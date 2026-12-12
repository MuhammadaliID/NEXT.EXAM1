'use client';

import { ShieldCheck, ShieldOff, UserX, UserCheck } from 'lucide-react';
import EmptyState from '@/components/ui/EmptyState';
import Badge from '@/components/ui/Badge';
import { formatDateLong } from '@/lib/format';

export default function UserTable({ users, loading, onToggleBlock, updatingId }) {
  if (!loading && users.length === 0) {
    return <EmptyState title="Пользователи не найдены" description="Измените запрос поиска" />;
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Пользователь</th>
            <th>Роль</th>
            <th>Регистрация</th>
            <th>Бронирования</th>
            <th>Статус</th>
            <th style={{ textAlign: 'right' }}>Действия</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.id}>
              <td>
                <div className="user-cell">
                  <span className="user-cell__name">{user.name}</span>
                  <span className="user-cell__email">{user.email}</span>
                </div>
              </td>
              <td>
                {user.role === 'ADMIN' ? (
                  <Badge variant="gold">
                    <ShieldCheck size={12} /> Администратор
                  </Badge>
                ) : (
                  <Badge variant="default">Пользователь</Badge>
                )}
              </td>
              <td style={{ whiteSpace: 'nowrap' }}>{formatDateLong((user.createdAt || '').slice(0, 10))}</td>
              <td style={{ fontWeight: 600 }}>{user.bookingsCount}</td>
              <td>
                {user.blocked ? (
                  <Badge variant="danger">
                    <UserX size={12} /> Заблокирован
                  </Badge>
                ) : (
                  <Badge variant="success">
                    <UserCheck size={12} /> Активен
                  </Badge>
                )}
              </td>
              <td>
                <div className="table__actions">
                  <button
                    type="button"
                    className={`btn btn--sm ${user.blocked ? 'btn--secondary' : 'btn--danger'}`}
                    disabled={updatingId === user.id}
                    onClick={() => onToggleBlock(user)}
                  >
                    {user.blocked ? (
                      <>
                        <ShieldOff size={14} /> Разблокировать
                      </>
                    ) : (
                      <>
                        <ShieldCheck size={14} /> Заблокировать
                      </>
                    )}
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
