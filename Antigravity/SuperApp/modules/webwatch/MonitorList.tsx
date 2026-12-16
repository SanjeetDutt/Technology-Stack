import { MonitorRow } from './MonitorRow';
import type { Monitor } from './types';
import styles from './MonitorList.module.less';

interface MonitorListProps {
  monitors: Monitor[];
  onMarkSeen: (id: string) => void;
  onRequestReset: (monitor: Monitor) => void;
  onTogglePause: (id: string) => void;
  onEdit: (monitor: Monitor) => void;
  onDelete: (id: string) => void;
}

export function MonitorList({
  monitors,
  onMarkSeen,
  onRequestReset,
  onTogglePause,
  onEdit,
  onDelete,
}: MonitorListProps) {
  return (
    <section aria-labelledby="monitors-list-heading" className={styles.section}>
      <div className={styles.header}>
        <h2 id="monitors-list-heading" className={styles.heading}>
          WATCHED ENDPOINTS
        </h2>
        <span className={styles.count}>
          {monitors.length} {monitors.length === 1 ? 'site' : 'sites'}
        </span>
      </div>

      {monitors.length > 0 ? (
        <div className={styles.list}>
          {monitors.map((monitor) => (
            <MonitorRow
              key={monitor.id}
              monitor={monitor}
              onMarkSeen={onMarkSeen}
              onRequestReset={onRequestReset}
              onTogglePause={onTogglePause}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      ) : (
        <p className={styles.empty}>No monitors match the current filter.</p>
      )}
    </section>
  );
}
