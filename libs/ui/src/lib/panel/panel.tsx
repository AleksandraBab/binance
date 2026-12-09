import type { ReactNode } from 'react';
import { Card } from '../card/card';
import styles from './panel.module.css';

interface PanelProps {
  title: string;
  description?: string;
  children?: ReactNode;
}

export function Panel({ title, description, children }: PanelProps) {
  return (
    <Card className={styles.panel}>
      <h2 className={styles.title}>{title}</h2>
      {description && <p className={styles.description}>{description}</p>}
      {children}
    </Card>
  );
}
