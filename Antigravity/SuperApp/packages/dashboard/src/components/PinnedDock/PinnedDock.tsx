import type { DragEvent } from 'react';
import type { MicroAppRecord } from '../../types/launcher.types';
import { AppTile } from '../AppTile';
import styles from './PinnedDock.module.less';

export interface PinnedDockProps {
    zoneId: 'zone-pinned' | 'zone-main';
    heading: string;
    countLabel: string;
    emptyMessage: string;
    apps: MicroAppRecord[];
    badgeCounts: Record<string, number>;
    editMode: boolean;
    variant: 'pinned' | 'main';
    onOpenApp: (app: MicroAppRecord) => void;
    onTogglePin: (appId: string) => void;
    onDragStartApp: (appId: string) => void;
    onDropTarget: (targetId: string) => void;
}

export const PinnedDock = ({
    zoneId,
    heading,
    countLabel,
    emptyMessage,
    apps,
    badgeCounts,
    editMode,
    variant,
    onOpenApp,
    onTogglePin,
    onDragStartApp,
    onDropTarget,
}: PinnedDockProps) => {
    const headingId = `${zoneId}-heading`;

    const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
        if (!editMode) return;
        event.preventDefault();
    };

    const handleDrop = (event: DragEvent<HTMLDivElement>) => {
        if (!editMode) return;
        event.preventDefault();
        onDropTarget(zoneId);
    };

    return (
        <section
            aria-labelledby={headingId}
            className={variant === 'pinned' ? styles.pinnedSection : styles.allAppsSection}
        >
            <div className={styles.sectionHeader}>
                <h2 id={headingId} className={styles.sectionTitle}>
                    {heading}
                </h2>
                <span className={styles.sectionCount}>{countLabel}</span>
            </div>

            <div
                data-zone={variant}
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className={styles.grid}
            >
                {apps.map((app) => (
                    <AppTile
                        key={app.id}
                        app={app}
                        badgeCount={badgeCounts[app.id] ?? 0}
                        editMode={editMode}
                        onOpenApp={onOpenApp}
                        onTogglePin={onTogglePin}
                        onDragStartApp={onDragStartApp}
                        onDropOnApp={onDropTarget}
                    />
                ))}
            </div>

            {apps.length === 0 && <p className={styles.emptyText}>{emptyMessage}</p>}
        </section>
    );
};

export default PinnedDock;
