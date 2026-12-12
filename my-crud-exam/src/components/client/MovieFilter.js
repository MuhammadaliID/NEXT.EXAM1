'use client';

export default function MovieFilter({ genres, value, onChange }) {
  const items = ['Все', ...genres];

  return (
    <div className="genre-filter" role="tablist" aria-label="Фильтр по жанрам">
      {items.map((genre) => {
        const active = genre === 'Все' ? !value || value === 'Все' : value === genre;
        return (
          <button
            key={genre}
            type="button"
            role="tab"
            aria-selected={active}
            className={`genre-filter__item ${active ? 'genre-filter__item--active' : ''}`}
            onClick={() => onChange(genre === 'Все' ? '' : genre)}
          >
            {genre}
          </button>
        );
      })}
    </div>
  );
}
