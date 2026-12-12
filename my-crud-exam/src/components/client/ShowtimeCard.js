'use client';

import { Clock, MapPin } from 'lucide-react';
import { formatPrice } from '@/lib/format';

export default function ShowtimeCard({ showtime, selected = false, onSelect }) {
  return (
    <button
      type="button"
      className={`showtime-card ${selected ? 'showtime-card--active' : ''}`}
      onClick={() => onSelect(showtime)}
    >
      <span className="showtime-card__time">{showtime.time}</span>
      <span className="showtime-card__hall">
        <MapPin size={13} /> {showtime.hallName}
      </span>
      <span className="showtime-card__price">
        <Clock size={13} /> от {formatPrice(showtime.price)}
      </span>
    </button>
  );
}
