import { lazy, Suspense, useCallback, useEffect, useMemo, useRef } from 'react';
import {
    Navigate,
    Route,
    Routes,
    useLocation,
    useNavigate,
    useNavigationType,
} from 'react-router-dom';
import { Button, ErrorBoundary, Icon, SkeletonLoader, Toast } from '@superapp/common';
import { selectChangesDetectedCount } from '@superapp/webwatch';
import { useAppDispatch, useAppSelector } from '../../../store/hooks';
import { initServiceWorker } from '../../services/swLifecycle';
import {
    clearShellToast,
    selectIsDarkTheme,
    setOfflineStatus,
    setSwUpdateReady,
    setSyncPending,
    setSystemPrefersDark,
    setThemePreference,
    showShellToast,
} from '../../store/shell.slice';
import { PageTransition } from '../PageTransition';
import styles from './AppShell.module.less';

const LazyDashboardView = lazy(() =>
    import('@superapp/dashboard').then((mod) => ({ default: mod.DashboardView }))
);

const LazyWebWatchView = lazy(() =>
    import('@superapp/webwatch').then((mod) => ({ default: mod.WebWatchView }))
);

export interface AppShellProps {
    enableServiceWorker?: boolean;
}

export const AppShell = ({ enableServiceWorker = true }: AppShellProps) => {
    const dispatch = useAppDispatch();
    const location = useLocation();
    const navigate = useNavigate();
    const navigationType = useNavigationType();

    const isDark = useAppSelector(selectIsDarkTheme);
    const { isOffline, syncPending, swUpdateReady, toast } = useAppSelector((state) => state.shell);
    const webWatchBadgeCount = useAppSelector(selectChangesDetectedCount);

    const toastTimerRef = useRef<number | null>(null);
    const applySwUpdateRef = useRef<() => Promise<void>>(async () => {});
    const prevPathRef = useRef<string>(location.pathname);

    const transitionDirection = useMemo<'forward' | 'back'>(() => {
        if (navigationType === 'POP') return 'back';
        const prevDepth = prevPathRef.current.split('/').filter(Boolean).length;
        const nextDepth = location.pathname.split('/').filter(Boolean).length;
        return nextDepth < prevDepth ? 'back' : 'forward';
    }, [location.pathname, navigationType]);

    useEffect(() => {
        prevPathRef.current = location.pathname;
    }, [location.pathname]);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDark);
    }, [isDark]);

    useEffect(() => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
            return;
        }
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = (event: MediaQueryListEvent) => {
            dispatch(setSystemPrefersDark(event.matches));
        };
        media.addEventListener('change', onChange);
        return () => media.removeEventListener('change', onChange);
    }, [dispatch]);

    useEffect(() => {
        const handleOffline = () => dispatch(setOfflineStatus(true));
        const handleOnline = () => {
            dispatch(setOfflineStatus(false));
            dispatch(setSyncPending(false));
            dispatch(
                showShellToast({
                    message: 'Back online. Workspace synced.',
                    icon: 'cloud_done',
                    position: 'bottom-right',
                })
            );
        };

        window.addEventListener('offline', handleOffline);
        window.addEventListener('online', handleOnline);
        return () => {
            window.removeEventListener('offline', handleOffline);
            window.removeEventListener('online', handleOnline);
        };
    }, [dispatch]);

    useEffect(() => {
        if (!enableServiceWorker) return;
        applySwUpdateRef.current = initServiceWorker({
            onNeedRefresh: () => {
                dispatch(setSwUpdateReady(true));
            },
        });
    }, [dispatch, enableServiceWorker]);

    useEffect(() => {
        return () => {
            if (toastTimerRef.current !== null) {
                window.clearTimeout(toastTimerRef.current);
            }
        };
    }, []);

    const handleNotify = useCallback(
        (
            message: string,
            icon = 'info',
            position: 'bottom-right' | 'bottom-left' = 'bottom-right'
        ) => {
            if (toastTimerRef.current !== null) {
                window.clearTimeout(toastTimerRef.current);
            }
            dispatch(showShellToast({ message, icon, position }));
            toastTimerRef.current = window.setTimeout(() => {
                dispatch(clearShellToast());
                toastTimerRef.current = null;
            }, 2200);
        },
        [dispatch]
    );

    const handleToggleTheme = useCallback(() => {
        dispatch(setThemePreference(isDark ? 'light' : 'dark'));
    }, [dispatch, isDark]);

    const badgeCounts = useMemo(() => ({ webwatch: webWatchBadgeCount }), [webWatchBadgeCount]);

    return (
        <div className={styles.shell}>
            {isOffline && (
                <div role="status" className={`${styles.statusBanner} ${styles.offlineBanner}`}>
                    <div className={styles.bannerText}>
                        <Icon name="cloud_off" size="md" />
                        <span>
                            Offline mode — cached data is active
                            {syncPending ? ' (changes queued for sync).' : '.'}
                        </span>
                    </div>
                </div>
            )}

            {swUpdateReady && (
                <div role="status" className={styles.statusBanner}>
                    <div className={styles.bannerText}>
                        <Icon name="system_update" size="md" />
                        <span>A new version of SuperApp is ready.</span>
                    </div>
                    <div className={styles.bannerActions}>
                        <Button
                            variant="tertiary"
                            onClick={() => dispatch(setSwUpdateReady(false))}
                        >
                            Dismiss
                        </Button>
                        <Button
                            variant="primary"
                            onClick={() => {
                                void applySwUpdateRef.current();
                            }}
                        >
                            Update
                        </Button>
                    </div>
                </div>
            )}

            <PageTransition routeKey={location.pathname} direction={transitionDirection}>
                <Routes location={location}>
                    <Route
                        path="/"
                        element={
                            <ErrorBoundary moduleName="Personal App Launcher">
                                <Suspense
                                    fallback={
                                        <SkeletonLoader
                                            variant="launcher"
                                            label="Loading Personal App Launcher"
                                        />
                                    }
                                >
                                    <LazyDashboardView
                                        isDark={isDark}
                                        onToggleTheme={handleToggleTheme}
                                        badgeCounts={badgeCounts}
                                        onNotify={handleNotify}
                                    />
                                </Suspense>
                            </ErrorBoundary>
                        }
                    />
                    <Route
                        path="/apps/webwatch"
                        element={
                            <ErrorBoundary moduleName="WebWatch">
                                <Suspense
                                    fallback={
                                        <SkeletonLoader
                                            variant="webwatch"
                                            label="Loading WebWatch"
                                        />
                                    }
                                >
                                    <LazyWebWatchView
                                        isDark={isDark}
                                        onToggleTheme={handleToggleTheme}
                                        onNotify={handleNotify}
                                        onNavigateBack={() => navigate('/')}
                                    />
                                </Suspense>
                            </ErrorBoundary>
                        }
                    />
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </PageTransition>

            {toast && <Toast message={toast.message} icon={toast.icon} position={toast.position} />}
        </div>
    );
};
