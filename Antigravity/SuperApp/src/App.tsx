import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastProvider } from '@/components/ui/Toast';
import { useTheme } from '@/hooks/useTheme';
import { DashboardPage } from '@modules/launcher/DashboardPage';
import { WebWatchPage } from '@modules/webwatch/WebWatchPage';
import { useMonitors } from '@modules/webwatch/useMonitors';

export function AppRoutes() {
  const { isDark, toggleTheme } = useTheme();
  const {
    monitors,
    kpis,
    secondsRemaining,
    markAsSeen,
    resetMonitor,
    togglePause,
    deleteMonitor,
    saveMonitor,
    triggerCronNow,
  } = useMonitors();

  return (
    <ToastProvider>
      <Routes>
        <Route
          path="/"
          element={
            <DashboardPage
              isDark={isDark}
              onToggleTheme={toggleTheme}
              webWatchBadgeCount={kpis.changesCount}
            />
          }
        />
        <Route
          path="/apps/webwatch"
          element={
            <WebWatchPage
              isDark={isDark}
              onToggleTheme={toggleTheme}
              monitors={monitors}
              kpis={kpis}
              secondsRemaining={secondsRemaining}
              onMarkSeen={markAsSeen}
              onResetMonitor={resetMonitor}
              onTogglePause={togglePause}
              onDeleteMonitor={deleteMonitor}
              onSaveMonitor={saveMonitor}
              onTriggerCronNow={triggerCronNow}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ToastProvider>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
