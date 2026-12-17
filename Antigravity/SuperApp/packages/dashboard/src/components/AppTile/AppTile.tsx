import type { DragEvent, KeyboardEvent, MouseEvent } from 'react';
import { Badge, Icon } from '@superapp/common';
import type { MicroAppRecord } from '../../types/launcher.types';
import styles from './AppTile.module.less';

export interface AppTileProps {
    app: MicroAppRecord;
    badgeCount: number;
    editMode: boolean;
    onOpenApp: (app: MicroAppRecord) => void;
    onTogglePin: (appId: string) => void;
    onDragStartApp: (appId: string) => void;
    onDropOnApp: (targetId: string) => void;
}

export const AppTile = ({
    app,
    badgeCount,
    editMode,
    onOpenApp,
    onTogglePin,
    onDragStartApp,
    onDropOnApp,
}: AppTileProps) => {
    const handleClick = (event: MouseEvent<HTMLDivElement>) => {
        if (editMode) {
            event.preventDefault();
            return;
        }
        onOpenApp(app);
    };

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (editMode) return;
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            onOpenApp(app);
        }
    };

    const handleDragStart = (event: DragEvent<HTMLDivElement>) => {
        if (!editMode) {
            event.preventDefault();
            return;
        }
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', app.id);
        onDragStartApp(app.id);
    };

    const handleDragOver = (event: DragEvent<HTMLDivElement>) => {
        if (!editMode) return;
        event.preventDefault();
    };

    const handleDrop = (event: DragEvent<HTMLDivElement>) => {
        if (!editMode) return;
        event.preventDefault();
        event.stopPropagation();
        onDropOnApp(app.id);
    };

    return (
        <div
            role="button"
            tabIndex={0}
            draggable={editMode}
            data-app-id={app.id}
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            onDragStart={handleDragStart}
            onDragOver={handleDragOver}
            onDrop={handleDrop}
            className={`${styles.tile} ${editMode ? styles.tileEditMode : ''}`.trim()}
        >
            <div className={styles.squircleWrap}>
                <div
                    className={`${styles.squircle} ${
                        app.active ? styles.squircleActive : styles.squirclePlaceholder
                    }`}
                >
                    <Icon name={app.icon} size="tile" />
                </div>

                {badgeCount > 0 ? (
                    <Badge
                        variant="numeric"
                        ariaLabel={`${badgeCount} updates in ${app.title}`}
                        className={styles.badgePosition}
                    >
                        {badgeCount}
                    </Badge>
                ) : (
                    !app.active && <span className={styles.soonPill}>SOON</span>
                )}

                <button
                    type="button"
                    aria-label={`${app.pinned ? 'Unpin' : 'Pin'} ${app.title}`}
                    onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        onTogglePin(app.id);
                    }}
                    className={`${styles.pinButton} ${app.pinned ? styles.pinButtonPinned : ''} ${
                        editMode ? styles.pinButtonVisible : ''
                    }`.trim()}
                >
                    <Icon name={app.pinned ? 'keep_off' : 'keep'} size="pin" />
                </button>
            </div>

            <span className={styles.label}>{app.title}</span>
        </div>
    );
};
