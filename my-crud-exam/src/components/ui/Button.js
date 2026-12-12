'use client';

export default function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  className = '',
  disabled = false,
  children,
  ...props
}) {
  const classes = ['btn', `btn--${variant}`, `btn--${size}`, className].filter(Boolean).join(' ');

  return (
    <button
      type="button"
      className={classes}
      disabled={disabled || loading}
      {...props}
    >
      {loading && <span className="btn__spinner" aria-hidden="true" />}
      {children}
    </button>
  );
}
