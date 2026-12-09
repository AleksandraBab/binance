import type { ComponentPropsWithoutRef } from 'react';
import styles from './card.module.css';

type CardProps = ComponentPropsWithoutRef<'section'>;

export function Card({ className, ...props }: CardProps) {
  return <section className={`${styles.card} ${className ?? ''}`} {...props} />;
}
