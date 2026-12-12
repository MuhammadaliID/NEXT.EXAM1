'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, totalPages, onChange }) {
  if (!totalPages || totalPages <= 1) return null;

  const pages = [];
  const from = Math.max(1, page - 2);
  const to = Math.min(totalPages, page + 2);
  for (let i = from; i <= to; i += 1) pages.push(i);

  return (
    <div className="pagination">
      <button
        type="button"
        className="pagination__btn"
        onClick={() => onChange(page - 1)}
        disabled={page <= 1}
        aria-label="Предыдущая страница"
      >
        <ChevronLeft size={18} />
      </button>

      {from > 1 && (
        <>
          <button type="button" className="pagination__btn" onClick={() => onChange(1)}>
            1
          </button>
          {from > 2 && <span className="pagination__dots">…</span>}
        </>
      )}

      {pages.map((item) => (
        <button
          key={item}
          type="button"
          className={`pagination__btn ${item === page ? 'pagination__btn--active' : ''}`}
          onClick={() => onChange(item)}
        >
          {item}
        </button>
      ))}

      {to < totalPages && (
        <>
          {to < totalPages - 1 && <span className="pagination__dots">…</span>}
          <button
            type="button"
            className="pagination__btn"
            onClick={() => onChange(totalPages)}
          >
            {totalPages}
          </button>
        </>
      )}

      <button
        type="button"
        className="pagination__btn"
        onClick={() => onChange(page + 1)}
        disabled={page >= totalPages}
        aria-label="Следующая страница"
      >
        <ChevronRight size={18} />
      </button>
    </div>
  );
}
