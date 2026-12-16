import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CronInterval, Monitor } from './types';

const STORAGE_KEY = 'superapp_webwatch_monitors_v1';
const CRON_CYCLE_SECONDS = 300;

export const DEFAULT_MONITORS: Monitor[] = [
  {
    id: 'm1',
    label: 'Linear Changelog',
    url: 'https://linear.app/changelog',
    status: 'changed',
    lastChecked: '4m ago',
    paused: false,
    cron: '15m',
  },
  {
    id: 'm2',
    label: 'Stripe API Upgrades',
    url: 'https://stripe.com/docs/upgrades',
    status: 'changed',
    lastChecked: '12m ago',
    paused: false,
    cron: '1h',
  },
  {
    id: 'm3',
    label: 'Raycast Releases',
    url: 'https://www.raycast.com/changelog',
    status: 'changed',
    lastChecked: '19m ago',
    paused: false,
    cron: '15m',
  },
  {
    id: 'm4',
    label: 'Vercel Status',
    url: 'https://www.vercel-status.com',
    status: 'no_changes',
    lastChecked: '2m ago',
    paused: false,
    cron: '5m',
  },
  {
    id: 'm5',
    label: 'Tailwind CSS Blog',
    url: 'https://tailwindcss.com/blog',
    status: 'no_changes',
    lastChecked: '38m ago',
    paused: false,
    cron: '6h',
  },
  {
    id: 'm6',
    label: 'Cloudflare Pricing',
    url: 'https://www.cloudflare.com/plans',
    status: 'no_changes',
    lastChecked: '2d ago',
    paused: true,
    cron: '6h',
  },
  {
    id: 'm7',
    label: 'OpenAI Status API',
    url: 'https://status.openai.com/api/v2',
    status: 'error',
    lastChecked: '1m ago',
    paused: false,
    cron: '5m',
  },
];

function loadMonitors(): Monitor[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_MONITORS;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.map((item) => ({
        ...item,
        cron: item.cron ?? '15m',
      })) as Monitor[];
    }
  } catch {
    // Ignore storage read failures.
  }
  return DEFAULT_MONITORS;
}

function saveMonitors(monitors: Monitor[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(monitors));
  } catch {
    // Ignore storage write failures.
  }
}

export function useMonitors() {
  const [monitors, setMonitors] = useState<Monitor[]>(loadMonitors);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(134);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsRemaining((prev) => (prev > 0 ? prev - 1 : CRON_CYCLE_SECONDS));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const updateAndPersist = useCallback((updater: (prev: Monitor[]) => Monitor[]) => {
    setMonitors((prev) => {
      const next = updater(prev);
      saveMonitors(next);
      return next;
    });
  }, []);

  const kpis = useMemo(() => {
    const activeCount = monitors.filter((m) => !m.paused).length;
    const changesCount = monitors.filter((m) => m.status === 'changed').length;
    const errorCount = monitors.filter((m) => m.status === 'error').length;
    return { activeCount, changesCount, errorCount };
  }, [monitors]);

  const markAsSeen = useCallback(
    (id: string) => {
      updateAndPersist((prev) =>
        prev.map((m) => (m.id === id ? { ...m, status: 'no_changes' } : m))
      );
    },
    [updateAndPersist]
  );

  const resetMonitor = useCallback(
    (id: string) => {
      updateAndPersist((prev) =>
        prev.map((m) =>
          m.id === id ? { ...m, status: 'no_changes', lastChecked: 'Just now' } : m
        )
      );
    },
    [updateAndPersist]
  );

  const togglePause = useCallback(
    (id: string) => {
      updateAndPersist((prev) =>
        prev.map((m) => (m.id === id ? { ...m, paused: !m.paused } : m))
      );
    },
    [updateAndPersist]
  );

  const deleteMonitor = useCallback(
    (id: string) => {
      updateAndPersist((prev) => prev.filter((m) => m.id !== id));
    },
    [updateAndPersist]
  );

  const saveMonitor = useCallback(
    (input: { editingId?: string | null; label: string; url: string; cron: CronInterval }) => {
      const trimmedLabel = input.label.trim();
      const trimmedUrl = input.url.trim();
      if (input.editingId) {
        updateAndPersist((prev) =>
          prev.map((m) =>
            m.id === input.editingId
              ? { ...m, label: trimmedLabel, url: trimmedUrl, cron: input.cron }
              : m
          )
        );
      } else {
        const created: Monitor = {
          id: `m${Date.now()}`,
          label: trimmedLabel,
          url: trimmedUrl,
          status: 'no_changes',
          paused: false,
          cron: input.cron,
          lastChecked: 'Just now',
        };
        updateAndPersist((prev) => [created, ...prev]);
      }
    },
    [updateAndPersist]
  );

  const triggerCronNow = useCallback(() => {
    updateAndPersist((prev) =>
      prev.map((m) => (m.paused ? m : { ...m, lastChecked: 'Just now' }))
    );
    setSecondsRemaining(CRON_CYCLE_SECONDS);
  }, [updateAndPersist]);

  return {
    monitors,
    kpis,
    secondsRemaining,
    markAsSeen,
    resetMonitor,
    togglePause,
    deleteMonitor,
    saveMonitor,
    triggerCronNow,
  };
}
