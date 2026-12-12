'use client';

import { Search, X } from 'lucide-react';

export default function SearchMovies({ value, onChange, placeholder = 'Поиск фильмов…' }) {
  return (
    <div className="search-box">
      <Search size={18} className="search-box__icon" />
      <input
        type="search"
        className="search-box__input"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        aria-label="Поиск фильмов"
      />
      {value && (
        <button
          type="button"
          className="search-box__clear"
          onClick={() => onChange('')}
          aria-label="Очистить поиск"
        >
          <X size={16} />
        </button>
      )}
    </div>
  );
}
