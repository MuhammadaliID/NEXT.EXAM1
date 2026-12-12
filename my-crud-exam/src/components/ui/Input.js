'use client';

import { forwardRef } from 'react';

const Input = forwardRef(function Input(
  { label, error, textarea = false, className = '', id, ...props },
  ref
) {
  const inputId = id || props.name;
  const classes = ['field__control', error ? 'field__control--error' : '', className]
    .filter(Boolean)
    .join(' ');

  return (
    <div className="field">
      {label && (
        <label className="field__label" htmlFor={inputId}>
          {label}
        </label>
      )}
      {textarea ? (
        <textarea id={inputId} ref={ref} className={`${classes} field__textarea`} {...props} />
      ) : (
        <input id={inputId} ref={ref} className={classes} {...props} />
      )}
      {error && <span className="field__error">{error}</span>}
    </div>
  );
});

export default Input;
