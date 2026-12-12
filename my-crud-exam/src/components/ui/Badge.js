'use client';

import { cn } from '@/lib/cn';

export default function Badge({ variant = 'default', children, className = '' }) {
  return <span className={cn('badge', `badge--${variant}`, className)}>{children}</span>;
}
