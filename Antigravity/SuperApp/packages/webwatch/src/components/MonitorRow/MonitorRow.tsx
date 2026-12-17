import { Badge, Button, Icon, type BadgeVariant } from '@superapp/common';
import type { IMonitorRecord, MonitorStatus } from '../../types/webwatch.types';
import { MonitorFavicon } from '../MonitorFavicon';
import styles from './MonitorRow.module.less';

export interface MonitorRowProps {
    monitor: IMonitorRecord;
    onMarkSeen: (id: string) => void;
    onRequestReset: (monitor: IMonitorRecord) => void;
    onTogglePause: (id: string) => void;
    onEdit: (monitor: IMonitorRecord) => void;
    onDelete: (id: string) => void;
}

const STATUS_META: Record<
    MonitorStatus,
    { variant: BadgeVariant; label: string; dotClass: string }
> = {
    changed: {
        variant: 'success',
        label: 'Changes Detected',
        dotClass: styles.dotChanged,
    },
    error: {
        variant: 'error',
        label: 'Error',
        dotClass: styles.dotError,
    },
    no_changes: {
        variant: 'status',
        label: 'No Changes',
        dotClass: styles.dotNeutral,
    },
};

export const MonitorRow = ({
    monitor,
    onMarkSeen,
    onRequestReset,
    onTogglePause,
    onEdit,
    onDelete,
}: MonitorRowProps) => {
    const statusMeta = STATUS_META[monitor.status];
    const isSeen = monitor.status === 'no_changes';

    return (
        <article className={styles.card}>
            <div className={styles.identityGroup}>
                <span
                    className={`${styles.desktopDot} ${statusMeta.dotClass}`}
                    aria-hidden="true"
                />
                <MonitorFavicon label={monitor.label} url={monitor.url} />

                <div className={styles.identityText}>
                    <div className={styles.titleRow}>
                        <h3 className={styles.title}>{monitor.label}</h3>
                        <Badge
                            variant={statusMeta.variant}
                            showDot={false}
                            className={styles.desktopBadge}
                        >
                            {statusMeta.label}
                        </Badge>
                    </div>
                    <p className={styles.url}>{monitor.url}</p>
                </div>
            </div>

            <div className={styles.mobileMetaRow}>
                <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                <span className={styles.timestamp}>Last checked {monitor.lastChecked}</span>
            </div>

            <div className={styles.desktopTimestamp}>
                <span className={styles.timestamp}>Last checked {monitor.lastChecked}</span>
            </div>

            <footer className={styles.footer}>
                <Button
                    variant="secondary"
                    disabled={isSeen}
                    onClick={() => onMarkSeen(monitor.id)}
                    className={styles.seenButton}
                >
                    {isSeen ? 'Seen' : 'Mark as Seen'}
                </Button>

                <div className={styles.iconActions}>
                    <Button
                        variant="icon"
                        aria-label={`Reset and recheck ${monitor.label}`}
                        title="Reset & Recheck"
                        onClick={() => onRequestReset(monitor)}
                    >
                        <Icon name="refresh" size="lg" />
                    </Button>

                    <Button
                        variant="icon"
                        aria-label={`${monitor.paused ? 'Resume' : 'Pause'} ${monitor.label}`}
                        title={monitor.paused ? 'Resume' : 'Pause'}
                        onClick={() => onTogglePause(monitor.id)}
                    >
                        <Icon name={monitor.paused ? 'play_arrow' : 'pause'} size="lg" />
                    </Button>

                    <Button
                        variant="icon"
                        aria-label={`Edit ${monitor.label}`}
                        title="Edit"
                        onClick={() => onEdit(monitor)}
                    >
                        <Icon name="edit" size="lg" />
                    </Button>

                    <Button
                        variant="icon"
                        aria-label={`Delete ${monitor.label}`}
                        title="Delete"
                        onClick={() => onDelete(monitor.id)}
                        className={styles.deleteBtn}
                    >
                        <Icon name="delete" size="lg" />
                    </Button>
                </div>
            </footer>
        </article>
    );
};
