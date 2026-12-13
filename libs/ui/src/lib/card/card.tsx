import type { ComponentProps } from 'react';
import styles from './card.module.css';

type CardProps = ComponentProps<'section'>;

export function Card({ className, ...props }: CardProps) {
  return <section className={`${styles.card} ${className ?? ''}`} {...props} />;
}