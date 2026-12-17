import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Icon, Input, PageContainer, SkeletonLoader, StickyTopBar } from '@superapp/common';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    reorderApps,
    resetLauncherLayout,
    setSearchQuery,
    toggleAppPin,
    toggleEditMode,
} from '../../store/launcher.slice';
import type { MicroAppRecord } from '../../types/launcher.types';
import styles from './DashboardView.module.less';

const LazyPinnedDock = lazy(() => import('../PinnedDock/PinnedDock'));

export interface DashboardViewProps {
    isDark: boolean;
    onToggleTheme: () => void;
    badgeCounts: Record<string, number>;
    onNotify: (message: string, icon?: string) => void;
}

function getGreeting(date: Date): string {
    const hour = date.getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
}

function formatDateTime(date: Date): string {
    const datePart = date.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'long',
        day: 'numeric',
        year: 'numeric',
    });
    const timePart = date.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
    });
    return `${datePart} · ${timePart}`;
}

export const DashboardView = ({
    isDark,
    onToggleTheme,
    badgeCounts,
    onNotify,
}: DashboardViewProps) => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { apps, editMode, searchQuery } = useAppSelector((state) => state.launcher);

    const [now, setNow] = useState<Date>(() => new Date());
    const [dragSourceId, setDragSourceId] = useState<string | null>(null);

    useEffect(() => {
        const timer = window.setInterval(() => setNow(new Date()), 30_000);
        return () => window.clearInterval(timer);
    }, []);

    const query = searchQuery.trim().toLowerCase();

    const pinnedApps = useMemo(
        () =>
            apps.filter((app) => app.pinned && (!query || app.title.toLowerCase().includes(query))),
        [apps, query]
    );

    const mainApps = useMemo(
        () =>
            apps.filter(
                (app) => !app.pinned && (!query || app.title.toLowerCase().includes(query))
            ),
        [apps, query]
    );

    const handleOpenApp = (app: MicroAppRecord) => {
        if (app.active) {
            navigate(app.route);
        } else {
            onNotify(`${app.title} is coming soon`, 'open_in_new');
        }
    };

    const handleDropTarget = (targetId: string) => {
        if (!dragSourceId || dragSourceId === targetId) return;
        dispatch(reorderApps({ sourceId: dragSourceId, targetId }));
        setDragSourceId(null);
    };

    return (
        <div className={styles.page}>
            <StickyTopBar
                title="SuperApp"
                icon="apps"
                isDark={isDark}
                onToggleTheme={onToggleTheme}
            />

            <PageContainer>
                <section
                    aria-label="Dashboard header and quick controls"
                    className={styles.headerSection}
                >
                    <div className={styles.headerRow}>
                        <div className={styles.greetingBlock}>
                            <h1 className={styles.greeting}>{getGreeting(now)}</h1>
                            <p className={styles.datetime}>{formatDateTime(now)}</p>
                        </div>

                        <div className={styles.controls}>
                            <div className={styles.searchWrap}>
                                <Icon name="search" size="lg" className={styles.searchIcon} />
                                <Input
                                    id="app-search"
                                    type="search"
                                    label="Search installed micro-apps"
                                    hideLabel
                                    value={searchQuery}
                                    onChange={(event) =>
                                        dispatch(setSearchQuery(event.target.value))
                                    }
                                    placeholder="Filter micro-apps..."
                                    autoComplete="off"
                                    hasLeadingIcon
                                    hasClearButton={searchQuery.length > 0}
                                />
                                {searchQuery.length > 0 && (
                                    <button
                                        type="button"
                                        aria-label="Clear search"
                                        onClick={() => dispatch(setSearchQuery(''))}
                                        className={styles.clearBtn}
                                    >
                                        <Icon name="close" size="md" />
                                    </button>
                                )}
                            </div>

                            <Button
                                variant={editMode ? 'primary' : 'secondary'}
                                aria-pressed={editMode}
                                onClick={() => dispatch(toggleEditMode())}
                            >
                                <Icon name="tune" size="md" />
                                <span>{editMode ? 'Done' : 'Edit Layout'}</span>
                            </Button>
                        </div>
                    </div>

                    {editMode && (
                        <div className={styles.editBanner}>
                            <div className={styles.editBannerInfo}>
                                <Icon name="drag_indicator" size="md" />
                                <p>
                                    Edit Mode active — drag tiles to reorder across Pinned and All
                                    Apps, or click the pin icon to pin/unpin.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => dispatch(resetLauncherLayout())}
                                className={styles.resetBtn}
                            >
                                Reset default layout
                            </button>
                        </div>
                    )}
                </section>

                <Suspense fallback={<SkeletonLoader variant="launcher" label="Loading app grid" />}>
                    <LazyPinnedDock
                        zoneId="zone-pinned"
                        heading="PINNED"
                        countLabel={`${pinnedApps.length} pinned`}
                        emptyMessage="No pinned apps match your filter."
                        apps={pinnedApps}
                        badgeCounts={badgeCounts}
                        editMode={editMode}
                        variant="pinned"
                        onOpenApp={handleOpenApp}
                        onTogglePin={(appId) => dispatch(toggleAppPin(appId))}
                        onDragStartApp={setDragSourceId}
                        onDropTarget={handleDropTarget}
                    />

                    <div className={styles.divider} role="separator" />

                    <LazyPinnedDock
                        zoneId="zone-main"
                        heading="ALL APPS"
                        countLabel={`${mainApps.length} apps`}
                        emptyMessage="No micro-apps found matching your search."
                        apps={mainApps}
                        badgeCounts={badgeCounts}
                        editMode={editMode}
                        variant="main"
                        onOpenApp={handleOpenApp}
                        onTogglePin={(appId) => dispatch(toggleAppPin(appId))}
                        onDragStartApp={setDragSourceId}
                        onDropTarget={handleDropTarget}
                    />
                </Suspense>
            </PageContainer>
        </div>
    );
};

export default DashboardView;
