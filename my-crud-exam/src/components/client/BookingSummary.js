'use client';

import { Calendar, Clock, MapPin, Ticket } from 'lucide-react';
import { formatPrice, formatShortDate, formatWeekday, formatDuration } from '@/lib/format';

export default function BookingSummary({ showtime, selectedSeats, onConfirm, loading, error }) {
  const regularCount = selectedSeats.filter((seat) => !seat.isVip).length;
  const vipCount = selectedSeats.filter((seat) => seat.isVip).length;
  const total = regularCount * (showtime?.price || 0) + vipCount * (showtime?.vipPrice || 0);

  return (
    <aside className="booking-summary">
      <div className="booking-summary__movie">
        <h3>{showtime?.movieTitle}</h3>
        <p className="booking-summary__muted">
          {formatDuration(showtime?.movieDuration)} · {showtime?.ageRating}
        </p>
      </div>

      <ul className="booking-summary__info">
        <li>
          <Calendar size={16} />
          <span>
            {formatShortDate(showtime?.date)}, {formatWeekday(showtime?.date)}
          </span>
        </li>
        <li>
          <Clock size={16} />
          <span>{showtime?.time}</span>
        </li>
        <li>
          <MapPin size={16} />
          <span>{showtime?.hallName}</span>
        </li>
      </ul>

      <div className="booking-summary__seats">
        <div className="booking-summary__row">
          <span>Выбрано мест</span>
          <strong>{selectedSeats.length}</strong>
        </div>
        {regularCount > 0 && (
          <div className="booking-summary__row booking-summary__row--muted">
            <span>Обычные × {regularCount}</span>
            <span>{formatPrice(showtime?.price || 0)}</span>
          </div>
        )}
        {vipCount > 0 && (
          <div className="booking-summary__row booking-summary__row--muted">
            <span>VIP × {vipCount}</span>
            <span>{formatPrice(showtime?.vipPrice || 0)}</span>
          </div>
        )}
        <div className="booking-summary__row booking-summary__row--muted">
          <span>Цена билета</span>
          <span>
            {formatPrice(showtime?.price || 0)} / VIP {formatPrice(showtime?.vipPrice || 0)}
          </span>
        </div>
        <div className="booking-summary__total">
          <span>Итого</span>
          <strong>{formatPrice(total)}</strong>
        </div>
      </div>

      {selectedSeats.length > 0 && (
        <div className="booking-summary__chips">
          {selectedSeats.map((seat) => (
            <span key={`${seat.row}-${seat.number}`} className="seat-chip">
              {seat.row} ряд · {seat.number}
              {seat.isVip ? ' · VIP' : ''}
            </span>
          ))}
        </div>
      )}

      {error && <p className="form-error">{error}</p>}

      <button
        type="button"
        className="btn btn--primary btn--block btn--lg"
        onClick={onConfirm}
        disabled={loading || selectedSeats.length === 0}
      >
        <Ticket size={18} />
        {loading ? 'Оформление…' : 'Подтвердить бронирование'}
      </button>

      {selectedSeats.length === 0 && (
        <p className="booking-summary__hint">Выберите свободные места на схеме зала</p>
      )}
    </aside>
  );
}
