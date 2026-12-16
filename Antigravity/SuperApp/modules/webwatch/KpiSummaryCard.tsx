import { formatCountdown, type KpiFilter } from './types';
import styles from './KpiSummaryCard.module.less';

interface KpiSummaryCardProps {
  activeCount: number;
  changesCount: number;
  errorCount: number;
  secondsRemaining: number;
  activeFilter: KpiFilter;
  searchQuery: string;
  onFilterChange: (filter: KpiFilter) => void;
  onSearchChange: (query: string) => void;
  onOpenCronModal: () => void;
}

export function KpiSummaryCard({
  activeCount,
  changesCount,
  errorCount,
  secondsRemaining,
  activeFilter,
  searchQuery,
  onFilterChange,
  onSearchChange,
  onOpenCronModal,
}: KpiSummaryCardProps) {
  return (
    <section aria-label="Monitor summary, filter, and search" className={styles.card}>
      <div className={styles.kpiGrid}>
        <button
          type="button"
          aria-pressed={activeFilter === 'all'}
          onClick={() => onFilterChange('all')}
          className={`${styles.kpiTile} ${activeFilter === 'all' ? styles.kpiTileActive : ''}`.trim()}
        >
          <span className={styles.kpiLabel}>Active Monitors</span>
          <span className={styles.kpiValue}>{activeCount}</span>
          <span className={styles.kpiSub}>Show all links</span>
        </button>

        <button
          type="button"
          aria-pressed={activeFilter === 'changed'}
          onClick={() => onFilterChange('changed')}
          className={`${styles.kpiTile} ${activeFilter === 'changed' ? styles.kpiTileActive : ''}`.trim()}
        >
          <span className={styles.kpiLabel}>Changes Detected</span>
          <span className={`${styles.kpiValue} ${styles.kpiValueSuccess}`}>{changesCount}</span>
          <span className={styles.kpiSub}>Filter changed</span>
        </button>

        <button
          type="button"
          aria-pressed={activeFilter === 'error'}
          onClick={() => onFilterChange('error')}
          className={`${styles.kpiTile} ${activeFilter === 'error' ? styles.kpiTileActive : ''}`.trim()}
        >
          <span className={styles.kpiLabel}>Failed Checks</span>
          <span className={`${styles.kpiValue} ${styles.kpiValueDanger}`}>{errorCount}</span>
          <span className={styles.kpiSub}>Filter failed</span>
        </button>

        <button type="button" onClick={onOpenCronModal} className={styles.kpiTile}>
          <span className={styles.kpiLabel}>Next Check</span>
          <span className={styles.kpiValue}>{formatCountdown(secondsRemaining)}</span>
          <span className={styles.triggerCue}>
            <span className="material-symbols-outlined" style={{ fontSize: 16 }} aria-hidden="true">
              play_arrow
            </span>
            <span>Trigger now</span>
          </span>
        </button>
      </div>

      <div className={styles.searchWrap}>
        <label htmlFor="monitor-search" className="sr-only">
          Search by label or domain name
        </label>
        <span className={`material-symbols-outlined ${styles.searchIcon}`} aria-hidden="true">
          search
        </span>
        <input
          id="monitor-search"
          type="search"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          placeholder="Search by label or domain name..."
          autoComplete="off"
          className={styles.searchInput}
        />
      </div>
    </section>
  );
}
