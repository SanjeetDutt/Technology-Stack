import { useMemo, useState } from 'react';
import { TopBar } from '@/components/layout/TopBar';
import { useToast } from '@/components/ui/toastContext';
import { CronTriggerModal } from './CronTriggerModal';
import { KpiSummaryCard } from './KpiSummaryCard';
import { MonitorList } from './MonitorList';
import { ResetMonitorModal } from './ResetMonitorModal';
import { WatchFormModal } from './WatchFormModal';
import type { CronInterval, KpiFilter, Monitor } from './types';
import styles from './WebWatchPage.module.less';

interface WebWatchPageProps {
  isDark: boolean;
  onToggleTheme: () => void;
  monitors: Monitor[];
  kpis: {
    activeCount: number;
    changesCount: number;
    errorCount: number;
  };
  secondsRemaining: number;
  onMarkSeen: (id: string) => void;
  onResetMonitor: (id: string) => void;
  onTogglePause: (id: string) => void;
  onDeleteMonitor: (id: string) => void;
  onSaveMonitor: (input: {
    editingId?: string | null;
    label: string;
    url: string;
    cron: CronInterval;
  }) => void;
  onTriggerCronNow: () => void;
}

export function WebWatchPage({
  isDark,
  onToggleTheme,
  monitors,
  kpis,
  secondsRemaining,
  onMarkSeen,
  onResetMonitor,
  onTogglePause,
  onDeleteMonitor,
  onSaveMonitor,
  onTriggerCronNow,
}: WebWatchPageProps) {
  const { showToast } = useToast();
  const [activeFilter, setActiveFilter] = useState<KpiFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingMonitor, setEditingMonitor] = useState<Monitor | null>(null);
  const [isCronOpen, setIsCronOpen] = useState(false);
  const [pendingReset, setPendingReset] = useState<Monitor | null>(null);

  const filteredMonitors = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return monitors.filter((m) => {
      const matchesFilter = activeFilter === 'all' || m.status === activeFilter;
      const matchesSearch =
        !query ||
        m.label.toLowerCase().includes(query) ||
        m.url.toLowerCase().includes(query);
      return matchesFilter && matchesSearch;
    });
  }, [monitors, activeFilter, searchQuery]);

  const handleOpenAdd = () => {
    setEditingMonitor(null);
    setIsFormOpen(true);
  };

  const handleOpenEdit = (monitor: Monitor) => {
    setEditingMonitor(monitor);
    setIsFormOpen(true);
  };

  const handleSave = (payload: {
    editingId?: string | null;
    label: string;
    url: string;
    cron: CronInterval;
  }) => {
    onSaveMonitor(payload);
    setIsFormOpen(false);
    setEditingMonitor(null);
    showToast(`${payload.editingId ? 'Updated' : 'Added'} ${payload.label.trim()}`, {
      position: 'bottom-left',
    });
  };

  const handleMarkSeen = (id: string) => {
    const target = monitors.find((m) => m.id === id);
    onMarkSeen(id);
    if (target) {
      showToast(`Marked ${target.label} as seen`, { position: 'bottom-left' });
    }
  };

  const handleTogglePause = (id: string) => {
    const target = monitors.find((m) => m.id === id);
    onTogglePause(id);
    if (target) {
      showToast(`${target.paused ? 'Resumed' : 'Paused'} ${target.label}`, {
        position: 'bottom-left',
      });
    }
  };

  const handleDelete = (id: string) => {
    const target = monitors.find((m) => m.id === id);
    onDeleteMonitor(id);
    if (target) {
      showToast(`Removed ${target.label}`, { position: 'bottom-left' });
    }
  };

  const handleConfirmReset = () => {
    if (!pendingReset) return;
    onResetMonitor(pendingReset.id);
    showToast(`Reset ${pendingReset.label} to No Changes`, { position: 'bottom-left' });
    setPendingReset(null);
  };

  const handleConfirmCron = () => {
    onTriggerCronNow();
    setIsCronOpen(false);
    showToast('Triggered cron check for all active monitors', { position: 'bottom-left' });
  };

  return (
    <div className={styles.page}>
      <TopBar
        title="WebWatch"
        icon="monitoring"
        backTo="/"
        wide
        isDark={isDark}
        onToggleTheme={onToggleTheme}
      />

      <main className={styles.main}>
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
          onFilterChange={setActiveFilter}
          onSearchChange={setSearchQuery}
          onOpenCronModal={() => setIsCronOpen(true)}
        />

        <MonitorList
          monitors={filteredMonitors}
          onMarkSeen={handleMarkSeen}
          onRequestReset={setPendingReset}
          onTogglePause={handleTogglePause}
          onEdit={handleOpenEdit}
          onDelete={handleDelete}
        />
      </main>

      <button type="button" onClick={handleOpenAdd} className={styles.fab}>
        <span className="material-symbols-outlined" style={{ fontSize: 20 }} aria-hidden="true">
          add
        </span>
        <span>Add Website</span>
      </button>

      <WatchFormModal
        isOpen={isFormOpen}
        editingMonitor={editingMonitor}
        existingMonitors={monitors}
        onClose={() => {
          setIsFormOpen(false);
          setEditingMonitor(null);
        }}
        onSave={handleSave}
      />

      <CronTriggerModal
        isOpen={isCronOpen}
        secondsRemaining={secondsRemaining}
        onClose={() => setIsCronOpen(false)}
        onConfirm={handleConfirmCron}
      />

      <ResetMonitorModal
        monitor={pendingReset}
        onClose={() => setPendingReset(null)}
        onConfirm={handleConfirmReset}
      />
    </div>
  );
}
