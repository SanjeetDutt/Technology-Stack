import type { IMonitorRecord } from '../../types/webwatch.types';
import { MonitorRow } from '../MonitorRow';
import styles from './MonitorList.module.less';

export interface MonitorListProps {
    monitors: IMonitorRecord[];
    onMarkSeen: (id: string) => void;
    onRequestReset: (monitor: IMonitorRecord) => void;
    onTogglePause: (id: string) => void;
    onEdit: (monitor: IMonitorRecord) => void;
    onDelete: (id: string) => void;
}

export const MonitorList = ({
    monitors,
    onMarkSeen,
    onRequestReset,
    onTogglePause,
    onEdit,
    onDelete,
}: MonitorListProps) => {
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
};

export default MonitorList;
