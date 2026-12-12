'use client';

import { Pencil, Trash2, Armchair, Crown } from 'lucide-react';
import EmptyState from '@/components/ui/EmptyState';
import Badge from '@/components/ui/Badge';

export default function HallTable({ halls, loading, onEdit, onDelete }) {
  if (!loading && halls.length === 0) {
    return <EmptyState title="Залов пока нет" description="Создайте первый зал и его схему мест" />;
  }

  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>Зал</th>
            <th>Схема</th>
            <th>Всего мест</th>
            <th>VIP-ряды</th>
            <th style={{ textAlign: 'right' }}>Действия</th>
          </tr>
        </thead>
        <tbody>
          {halls.map((hall) => (
            <tr key={hall.id}>
              <td>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span
                    style={{
                      display: 'grid',
                      placeItems: 'center',
                      width: 34,
                      height: 34,
                      borderRadius: 8,
                      background: 'var(--accent-soft)',
                      color: 'var(--accent-hover)',
                    }}
                  >
                    <Armchair size={16} />
                  </span>
                  <span style={{ fontWeight: 600 }}>{hall.name}</span>
                </div>
              </td>
              <td>
                {hall.rows} рядов × {hall.seatsPerRow} мест
              </td>
              <td style={{ fontWeight: 600 }}>{hall.rows * hall.seatsPerRow}</td>
              <td>
                {(hall.vipRows || []).length ? (
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {hall.vipRows.map((row) => (
                      <Badge key={row} variant="gold">
                        <Crown size={11} /> {row} ряд
                      </Badge>
                    ))}
                  </div>
                ) : (
                  <span style={{ color: 'var(--text-muted)' }}>нет</span>
                )}
              </td>
              <td>
                <div className="table__actions">
                  <button
                    type="button"
                    className="icon-btn"
                    title="Редактировать"
                    onClick={() => onEdit(hall)}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    className="icon-btn icon-btn--danger"
                    title="Удалить"
                    onClick={() => onDelete(hall)}
                  >
                    <Trash2 size={16} />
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
