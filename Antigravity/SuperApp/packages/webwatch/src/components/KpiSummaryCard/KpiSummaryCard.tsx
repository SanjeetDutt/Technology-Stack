import { Icon, Input } from '@superapp/common';
import { formatCountdown, type KpiFilter } from '../../types/webwatch.types';
import styles from './KpiSummaryCard.module.less';

export interface KpiSummaryCardProps {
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

export const KpiSummaryCard = ({
    activeCount,
    changesCount,
    errorCount,
    secondsRemaining,
    activeFilter,
    searchQuery,
    onFilterChange,
    onSearchChange,
    onOpenCronModal,
}: KpiSummaryCardProps) => {
    return (
        <section aria-label="Monitor summary, filter, and search" className={styles.card}>
            <div className={styles.kpiGrid}>
                <button
                    type="button"
                    aria-pressed={activeFilter === 'all'}
                    onClick={() => onFilterChange('all')}
                    className={`${styles.kpiTile} ${
                        activeFilter === 'all' ? styles.kpiTileActive : ''
                    }`.trim()}
                >
                    <span className={styles.kpiLabel}>Active Monitors</span>
                    <span className={styles.kpiValue}>{activeCount}</span>
                    <span className={styles.kpiSub}>Show all links</span>
                </button>

                <button
                    type="button"
                    aria-pressed={activeFilter === 'changed'}
                    onClick={() => onFilterChange('changed')}
                    className={`${styles.kpiTile} ${
                        activeFilter === 'changed' ? styles.kpiTileActive : ''
                    }`.trim()}
                >
                    <span className={styles.kpiLabel}>Changes Detected</span>
                    <span className={`${styles.kpiValue} ${styles.kpiValueSuccess}`}>
                        {changesCount}
                    </span>
                    <span className={styles.kpiSub}>Filter changed</span>
                </button>

                <button
                    type="button"
                    aria-pressed={activeFilter === 'error'}
                    onClick={() => onFilterChange('error')}
                    className={`${styles.kpiTile} ${
                        activeFilter === 'error' ? styles.kpiTileActive : ''
                    }`.trim()}
                >
                    <span className={styles.kpiLabel}>Failed Checks</span>
                    <span className={`${styles.kpiValue} ${styles.kpiValueDanger}`}>
                        {errorCount}
                    </span>
                    <span className={styles.kpiSub}>Filter failed</span>
                </button>

                <button type="button" onClick={onOpenCronModal} className={styles.kpiTile}>
                    <span className={styles.kpiLabel}>Next Check</span>
                    <span className={styles.kpiValue}>{formatCountdown(secondsRemaining)}</span>
                    <span className={styles.triggerCue}>
                        <Icon name="play_arrow" size="sm" />
                        <span>Trigger now</span>
                    </span>
                </button>
            </div>

            <div className={styles.searchWrap}>
                <Icon name="search" size="lg" className={styles.searchIcon} />
                <Input
                    id="monitor-search"
                    type="search"
                    label="Search by label or domain name"
                    hideLabel
                    value={searchQuery}
                    onChange={(event) => onSearchChange(event.target.value)}
                    placeholder="Search by label or domain name..."
                    autoComplete="off"
                    hasLeadingIcon
                />
            </div>
        </section>
    );
};
