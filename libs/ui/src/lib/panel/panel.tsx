import { useId } from 'react';
import type { ComponentProps, ReactNode } from 'react';
import { Card } from '../card/card';
import styles from './panel.module.css';

type PanelProps = ComponentProps<typeof Card> & {
  title: string;
  description?: ReactNode;
  action?: ReactNode;
};

export function Panel({
  title,
  description,
  action,
  className,
  'aria-labelledby': ariaLabelledBy,
  children,
  ...props
}: PanelProps) {
  const titleId = useId();

  return (
    <Card
      {...props}
      className={`${styles.panel} ${className ?? ''}`}
      aria-labelledby={ariaLabelledBy ?? titleId}
    >
      <div className={styles.header}>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {action && <div className={styles.action}>{action}</div>}
      </div>
      {description && <p className={styles.description}>{description}</p>}
      {children}
    </Card>
  );
}
