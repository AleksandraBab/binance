import styles from './empty-state.module.css';

interface EmptyStateProps {
  title: string;
  description: string;
}

export function EmptyState({ title, description }: EmptyStateProps) {
  return (
    <div className={styles.emptyState}>
      <div className={styles.emptyIcon} aria-hidden="true">
        <svg className={styles.emptySvg} viewBox="0 0 24 24" fill="none">
          <path d="M4 17.5 9 12l3.5 3 6-7M15 8h3.5v3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <div className={styles.emptyTitle}>{title}</div>
      <p className={styles.emptyDescription}>{description}</p>
    </div>
  );
}
