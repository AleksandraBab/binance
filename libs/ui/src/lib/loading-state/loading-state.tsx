import styles from './loading-state.module.css';

interface LoadingStateProps {
  title: string;
  description?: string;
}

export function LoadingState({ title, description }: LoadingStateProps) {
  return (
    <div className={styles.loadingState} role="status">
      <span className={styles.spinner} aria-hidden="true" />
      <span className={styles.title}>{title}</span>
      {description && <span className={styles.description}>{description}</span>}
    </div>
  );
}
