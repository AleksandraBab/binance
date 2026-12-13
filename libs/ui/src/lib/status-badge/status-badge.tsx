import type { ComponentProps } from 'react';
import type { ConnectionStatus } from '@crypto-workspace/shared-types';
import styles from './status-badge.module.css';

type StatusBadgeProps = ComponentProps<'span'> & {
  status: ConnectionStatus;
  label?: string;
};

const statusLabels: Record<ConnectionStatus, string> = {
  idle: 'Not connected',
  connecting: 'Connecting',
  connected: 'Connected',
  disconnected: 'Disconnected',
  error: 'Connection error',
};

export function StatusBadge({
  status,
  label,
  className,
  ref,
  role = 'status',
  'aria-live': ariaLive = 'polite',
  ...props
}: StatusBadgeProps) {
  return (
    <span
      {...props}
      ref={ref}
      role={role}
      aria-live={ariaLive}
      className={`${styles.badge} ${styles[status] ?? ''} ${className ?? ''}`}
    >
      <span className={styles.dot} aria-hidden="true" />
      {label ?? statusLabels[status]}
    </span>
  );
}
