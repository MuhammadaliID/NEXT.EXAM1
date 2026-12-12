'use client';

import { Film } from 'lucide-react';

export default function SectionHeader({ title, icon: Icon = Film, action = null }) {
  return (
    <div className="section-header">
      <h2 className="section-header__title">
        <Icon size={22} />
        {title}
      </h2>
      {action}
    </div>
  );
}
