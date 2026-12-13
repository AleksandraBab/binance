import type { ComponentProps, ReactNode } from 'react';
import styles from './empty-state.module.css';

type EmptyStateProps = ComponentProps<'div'> & {
  title: string;
  description?: string;
  icon?: ReactNode;
  action?: ReactNode;
};

const DefaultIcon = (
  <svg className={styles.emptySvg} viewBox="0 0 24 24" fill="none">
    <path
      d="M4 17.5 9 12l3.5 3 6-7M15 8h3.5v3.5"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

export function EmptyState({
  title,
  description,
  icon = DefaultIcon,
  action,
  className,
  ...props
}: EmptyStateProps) {
  return (
    <div className={`${styles.emptyState} ${className ?? ''}`} role="status" {...props}>
      <div className={styles.emptyIcon} aria-hidden="true">
        {icon}
      </div>
      <h3 className={styles.emptyTitle}>{title}</h3>
      {description && <p className={styles.emptyDescription}>{description}</p>}
      {action && <div className={styles.emptyAction}>{action}</div>}
    </div>
  );
}