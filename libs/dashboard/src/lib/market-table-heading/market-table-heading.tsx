import styles from './market-table-heading.module.css';

interface MarketTableHeadingProps {
  columns: readonly [string, string, string];
}

export function MarketTableHeading({ columns }: MarketTableHeadingProps) {
  return (
    <div className={styles.heading}>
      <span>{columns[0]}</span>
      <span className={styles.alignRight}>{columns[1]}</span>
      <span className={styles.alignRight}>{columns[2]}</span>
    </div>
  );
}
