import { useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useDroppable,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, rectSortingStrategy, sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { TopBar } from '@/components/layout/TopBar';
import { Button } from '@/components/ui/Button';
import { AppTile } from './AppTile';
import { useLauncherLayout } from './useLauncherLayout';
import styles from './DashboardPage.module.less';

interface DashboardPageProps {
  isDark: boolean;
  onToggleTheme: () => void;
  webWatchBadgeCount: number;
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

function DroppableZone({
  id,
  className,
  children,
}: {
  id: string;
  className: string;
  children: React.ReactNode;
}) {
  const { setNodeRef } = useDroppable({ id });
  return (
    <div ref={setNodeRef} className={className}>
      {children}
    </div>
  );
}

export function DashboardPage({
  isDark,
  onToggleTheme,
  webWatchBadgeCount,
}: DashboardPageProps) {
  const [now, setNow] = useState(() => new Date());
  const [searchQuery, setSearchQuery] = useState('');
  const [editMode, setEditMode] = useState(false);

  const badgeCounts = useMemo(
    () => ({ webwatch: webWatchBadgeCount }),
    [webWatchBadgeCount]
  );

  const { apps, togglePin, moveApp, resetLayout } = useLauncherLayout(badgeCounts);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const query = searchQuery.trim().toLowerCase();
  const pinnedApps = useMemo(
    () =>
      apps.filter(
        (app) => app.pinned && (!query || app.title.toLowerCase().includes(query))
      ),
    [apps, query]
  );
  const mainApps = useMemo(
    () =>
      apps.filter(
        (app) => !app.pinned && (!query || app.title.toLowerCase().includes(query))
      ),
    [apps, query]
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;
    moveApp(String(active.id), String(over.id));
  };

  return (
    <div className={styles.page}>
      <TopBar title="SuperApp" icon="apps" isDark={isDark} onToggleTheme={onToggleTheme} />

      <main className={styles.main}>
        <section aria-label="Dashboard header and quick controls" className={styles.headerSection}>
          <div className={styles.headerRow}>
            <div className={styles.greetingBlock}>
              <h1 className={styles.greeting}>{getGreeting(now)}</h1>
              <p className={styles.datetime}>{formatDateTime(now)}</p>
            </div>

            <div className={styles.controls}>
              <div className={styles.searchWrap}>
                <label htmlFor="app-search" className="sr-only">
                  Search installed micro-apps
                </label>
                <span className={`material-symbols-outlined ${styles.searchIcon}`} aria-hidden="true">
                  search
                </span>
                <input
                  id="app-search"
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Filter micro-apps..."
                  autoComplete="off"
                  className={styles.searchInput}
                />
                {searchQuery.length > 0 && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchQuery('')}
                    className={styles.clearBtn}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
                      close
                    </span>
                  </button>
                )}
              </div>

              <Button
                variant={editMode ? 'primary' : 'secondary'}
                aria-pressed={editMode}
                onClick={() => setEditMode((prev) => !prev)}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
                  tune
                </span>
                <span>{editMode ? 'Done' : 'Edit Layout'}</span>
              </Button>
            </div>
          </div>

          {editMode && (
            <div className={styles.editBanner}>
              <div className={styles.editBannerInfo}>
                <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
                  drag_indicator
                </span>
                <p>
                  Edit Mode active — drag tiles to reorder across Pinned and All Apps, or click the
                  pin icon to pin/unpin.
                </p>
              </div>
              <button type="button" onClick={resetLayout} className={styles.resetBtn}>
                Reset default layout
              </button>
            </div>
          )}
        </section>

        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={handleDragEnd}
        >
          <section aria-labelledby="pinned-heading" className={styles.pinnedSection}>
            <div className={styles.sectionHeader}>
              <h2 id="pinned-heading" className={styles.sectionTitle}>
                PINNED
              </h2>
              <span className={styles.sectionCount}>
                {pinnedApps.length} pinned
              </span>
            </div>

            <SortableContext
              items={pinnedApps.map((app) => app.id)}
              strategy={rectSortingStrategy}
            >
              <DroppableZone id="zone-pinned" className={styles.grid}>
                {pinnedApps.map((app) => (
                  <AppTile
                    key={app.id}
                    app={app}
                    editMode={editMode}
                    onTogglePin={togglePin}
                  />
                ))}
              </DroppableZone>
            </SortableContext>

            {pinnedApps.length === 0 && (
              <p className={styles.emptyText}>
                {query
                  ? 'No pinned apps match your filter.'
                  : 'No pinned apps. Use the pin button to pin an app here.'}
              </p>
            )}
          </section>

          <div className={styles.divider} role="separator" />

          <section aria-labelledby="all-apps-heading" className={styles.allAppsSection}>
            <div className={styles.sectionHeader}>
              <h2 id="all-apps-heading" className={styles.sectionTitle}>
                ALL APPS
              </h2>
              <span className={styles.sectionCount}>
                {mainApps.length} {mainApps.length === 1 ? 'app' : 'apps'}
              </span>
            </div>

            <SortableContext
              items={mainApps.map((app) => app.id)}
              strategy={rectSortingStrategy}
            >
              <DroppableZone id="zone-main" className={styles.grid}>
                {mainApps.map((app) => (
                  <AppTile
                    key={app.id}
                    app={app}
                    editMode={editMode}
                    onTogglePin={togglePin}
                  />
                ))}
              </DroppableZone>
            </SortableContext>

            {mainApps.length === 0 && (
              <p className={styles.emptyText}>
                {query
                  ? 'No micro-apps found matching your search.'
                  : 'All registered micro-apps are currently pinned.'}
              </p>
            )}
          </section>
        </DndContext>
      </main>
    </div>
  );
}
