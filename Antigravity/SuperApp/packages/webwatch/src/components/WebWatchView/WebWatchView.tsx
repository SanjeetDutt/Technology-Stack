import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, PageContainer, SkeletonLoader, StickyTopBar } from '@superapp/common';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
    createMonitorThunk,
    deleteMonitorThunk,
    fetchMonitorsThunk,
    markMonitorSeenThunk,
    resetMonitorThunk,
    setActiveFilter,
    setMonitorSearchQuery,
    tickCountdown,
    toggleMonitorPauseThunk,
    triggerCronCheckThunk,
    updateMonitorThunk,
} from '../../store/webwatch.slice';
import type { IMonitorPayload, IMonitorRecord } from '../../types/webwatch.types';
import { KpiSummaryCard } from '../KpiSummaryCard';
import styles from './WebWatchView.module.less';

const LazyMonitorList = lazy(() => import('../MonitorList/MonitorList'));
const LazyWatchFormModal = lazy(() => import('../WatchFormModal/WatchFormModal'));
const LazyCronTriggerModal = lazy(() => import('../CronTriggerModal/CronTriggerModal'));
const LazyResetMonitorModal = lazy(() => import('../ResetMonitorModal/ResetMonitorModal'));

export interface WebWatchViewProps {
    isDark: boolean;
    onToggleTheme: () => void;
    onNotify: (message: string, icon?: string, position?: 'bottom-right' | 'bottom-left') => void;
    onNavigateBack?: () => void;
}

export const WebWatchView = ({
    isDark,
    onToggleTheme,
    onNotify,
    onNavigateBack,
}: WebWatchViewProps) => {
    const dispatch = useAppDispatch();
    const navigate = useNavigate();
    const { monitors, activeFilter, searchQuery, secondsRemaining } = useAppSelector(
        (state) => state.webwatch
    );

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingMonitor, setEditingMonitor] = useState<IMonitorRecord | null>(null);
    const [isCronOpen, setIsCronOpen] = useState(false);
    const [pendingReset, setPendingReset] = useState<IMonitorRecord | null>(null);

    useEffect(() => {
        void dispatch(fetchMonitorsThunk());
    }, [dispatch]);

    useEffect(() => {
        const timer = window.setInterval(() => {
            dispatch(tickCountdown());
        }, 1000);
        return () => window.clearInterval(timer);
    }, [dispatch]);

    const kpis = useMemo(() => {
        const activeCount = monitors.filter((m) => !m.paused).length;
        const changesCount = monitors.filter((m) => m.status === 'changed').length;
        const errorCount = monitors.filter((m) => m.status === 'error').length;
        return { activeCount, changesCount, errorCount };
    }, [monitors]);

    const filteredMonitors = useMemo(() => {
        const query = searchQuery.trim().toLowerCase();
        return monitors.filter((item) => {
            const matchesFilter = activeFilter === 'all' || item.status === activeFilter;
            const matchesSearch =
                !query ||
                item.label.toLowerCase().includes(query) ||
                item.url.toLowerCase().includes(query);
            return matchesFilter && matchesSearch;
        });
    }, [monitors, activeFilter, searchQuery]);

    const handleBack = () => {
        if (onNavigateBack) {
            onNavigateBack();
        } else {
            navigate('/');
        }
    };

    const handleSaveMonitor = async (payload: IMonitorPayload, editingId: string | null) => {
        if (editingId) {
            await dispatch(updateMonitorThunk({ id: editingId, payload }));
            onNotify(`Updated ${payload.label.trim()}`, 'info', 'bottom-left');
        } else {
            await dispatch(createMonitorThunk(payload));
            onNotify(`Added ${payload.label.trim()}`, 'info', 'bottom-left');
        }
        setIsFormOpen(false);
        setEditingMonitor(null);
    };

    const handleMarkSeen = async (id: string) => {
        const target = monitors.find((m) => m.id === id);
        await dispatch(markMonitorSeenThunk(id));
        if (target) {
            onNotify(`Marked ${target.label} as seen`, 'info', 'bottom-left');
        }
    };

    const handleTogglePause = async (id: string) => {
        const target = monitors.find((m) => m.id === id);
        await dispatch(toggleMonitorPauseThunk(id));
        if (target) {
            onNotify(
                `${target.paused ? 'Resumed' : 'Paused'} ${target.label}`,
                'info',
                'bottom-left'
            );
        }
    };

    const handleDelete = async (id: string) => {
        const target = monitors.find((m) => m.id === id);
        await dispatch(deleteMonitorThunk(id));
        if (target) {
            onNotify(`Removed ${target.label}`, 'info', 'bottom-left');
        }
    };

    const handleConfirmReset = async () => {
        if (!pendingReset) return;
        await dispatch(resetMonitorThunk(pendingReset.id));
        onNotify(`Reset ${pendingReset.label} to No Changes`, 'info', 'bottom-left');
        setPendingReset(null);
    };

    const handleConfirmCron = async () => {
        await dispatch(triggerCronCheckThunk());
        setIsCronOpen(false);
        onNotify('Triggered cron check for all active monitors', 'info', 'bottom-left');
    };

    return (
        <div className={styles.page}>
            <StickyTopBar
                title="WebWatch"
                icon="monitoring"
                onBack={handleBack}
                wide
                isDark={isDark}
                onToggleTheme={onToggleTheme}
            />

            <PageContainer wide fabClearance>
                <section aria-label="WebWatch header" className={styles.headingBlock}>
                    <h1 className={styles.title}>WebWatch Monitors</h1>
                    <p className={styles.subtitle}>
                        Scheduled URL change tracker with automated cron checks and diff history
                    </p>
                </section>

                <KpiSummaryCard
                    activeCount={kpis.activeCount}
                    changesCount={kpis.changesCount}
                    errorCount={kpis.errorCount}
                    secondsRemaining={secondsRemaining}
                    activeFilter={activeFilter}
                    searchQuery={searchQuery}
                    onFilterChange={(filter) => dispatch(setActiveFilter(filter))}
                    onSearchChange={(query) => dispatch(setMonitorSearchQuery(query))}
                    onOpenCronModal={() => setIsCronOpen(true)}
                />

                <Suspense fallback={<SkeletonLoader variant="webwatch" label="Loading monitors" />}>
                    <LazyMonitorList
                        monitors={filteredMonitors}
                        onMarkSeen={(id) => {
                            void handleMarkSeen(id);
                        }}
                        onRequestReset={setPendingReset}
                        onTogglePause={(id) => {
                            void handleTogglePause(id);
                        }}
                        onEdit={(monitor) => {
                            setEditingMonitor(monitor);
                            setIsFormOpen(true);
                        }}
                        onDelete={(id) => {
                            void handleDelete(id);
                        }}
                    />
                </Suspense>
            </PageContainer>

            <button
                type="button"
                onClick={() => {
                    setEditingMonitor(null);
                    setIsFormOpen(true);
                }}
                className={styles.fab}
            >
                <Icon name="add" size="lg" />
                <span>Add Website</span>
            </button>

            <Suspense fallback={null}>
                {isFormOpen && (
                    <LazyWatchFormModal
                        isOpen={isFormOpen}
                        editingMonitor={editingMonitor}
                        existingMonitors={monitors}
                        secondsRemaining={secondsRemaining}
                        onClose={() => {
                            setIsFormOpen(false);
                            setEditingMonitor(null);
                        }}
                        onSave={(payload, editingId) => {
                            void handleSaveMonitor(payload, editingId);
                        }}
                    />
                )}

                {isCronOpen && (
                    <LazyCronTriggerModal
                        isOpen={isCronOpen}
                        secondsRemaining={secondsRemaining}
                        onClose={() => setIsCronOpen(false)}
                        onConfirm={() => {
                            void handleConfirmCron();
                        }}
                    />
                )}

                {pendingReset !== null && (
                    <LazyResetMonitorModal
                        monitor={pendingReset}
                        onClose={() => setPendingReset(null)}
                        onConfirm={() => {
                            void handleConfirmReset();
                        }}
                    />
                )}
            </Suspense>
        </div>
    );
};

export default WebWatchView;
