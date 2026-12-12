'use client';

import { useMemo } from 'react';

function isSelected(selected, seat) {
  return selected.some((item) => item.row === seat.row && item.number === seat.number);
}

export default function SeatMap({ seats = [], selected = [], onToggle, disabled = false }) {
  const rows = useMemo(() => {
    const grouped = new Map();
    for (const seat of seats) {
      if (!grouped.has(seat.row)) grouped.set(seat.row, []);
      grouped.get(seat.row).push(seat);
    }
    return [...grouped.entries()]
      .sort((a, b) => a[0] - b[0])
      .map(([row, list]) => [row, list.sort((a, b) => a.number - b.number)]);
  }, [seats]);

  if (seats.length === 0) {
    return <p className="seat-map__empty">Схема зала недоступна</p>;
  }

  return (
    <div className="seat-map">
      <div className="seat-map__screen">
        <span>ЭКРАН</span>
      </div>

      <div className="seat-map__hall">
        {rows.map(([row, list]) => (
          <div key={row} className="seat-map__row">
            <span className="seat-map__row-number">{row}</span>
            <div className="seat-map__seats">
              {list.map((seat) => {
                const selectedSeat = isSelected(selected, seat);
                const classes = [
                  'seat',
                  seat.isVip ? 'seat--vip' : '',
                  seat.occupied ? 'seat--occupied' : '',
                  selectedSeat ? 'seat--selected' : '',
                ]
                  .filter(Boolean)
                  .join(' ');

                return (
                  <button
                    key={`${seat.row}-${seat.number}`}
                    type="button"
                    className={classes}
                    disabled={disabled || seat.occupied}
                    onClick={() => onToggle(seat)}
                    title={
                      seat.occupied
                        ? 'Занято'
                        : `${row} ряд, место ${seat.number}${seat.isVip ? ' (VIP)' : ''}`
                    }
                    aria-label={`${row} ряд, место ${seat.number}`}
                    aria-pressed={selectedSeat}
                  >
                    {seat.number}
                  </button>
                );
              })}
            </div>
            <span className="seat-map__row-number">{row}</span>
          </div>
        ))}
      </div>

      <div className="seat-map__legend">
        <span>
          <i className="seat seat--demo" /> Свободно
        </span>
        <span>
          <i className="seat seat--demo seat--vip" /> VIP
        </span>
        <span>
          <i className="seat seat--demo seat--selected" /> Выбрано
        </span>
        <span>
          <i className="seat seat--demo seat--occupied" /> Занято
        </span>
      </div>
    </div>
  );
}
