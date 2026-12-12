'use client';

import { Film } from 'lucide-react';

export default function EmptyState({ icon: Icon = Film, title, description, action = null }) {
  return (
    <div className="empty-state">
      <div className="empty-state__icon">
        <Icon size={36} />
      </div>
      <h3 className="empty-state__title">{title}</h3>
      {description && <p className="empty-state__description">{description}</p>}
      {action}
    </div>
  );
}
