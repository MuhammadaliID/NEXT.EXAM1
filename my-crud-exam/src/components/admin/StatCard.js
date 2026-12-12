'use client';

export default function StatCard({ icon: Icon, label, value, tone = 'accent' }) {
  return (
    <div className="stat-card">
      <div className={`stat-card__icon ${tone === 'accent' ? '' : `stat-card__icon--${tone}`}`}>
        <Icon size={22} />
      </div>
      <div className="stat-card__body">
        <div className="stat-card__label">{label}</div>
        <div className="stat-card__value">{value}</div>
      </div>
    </div>
  );
}
