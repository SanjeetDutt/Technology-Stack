import { useCallback, useMemo, useState } from 'react';
import { MICRO_APPS, type MicroAppDefinition } from '@/registry/microApps';

export interface LauncherLayoutEntry {
  id: string;
  pinned: boolean;
}

export interface LauncherAppItem extends MicroAppDefinition {
  pinned: boolean;
  badge: number;
}

const STORAGE_KEY = 'superapp_launcher_layout_v1';

function getDefaultEntries(): LauncherLayoutEntry[] {
  return MICRO_APPS.map((app) => ({
    id: app.id,
    pinned: app.defaultPinned,
  }));
}

function loadEntries(): LauncherLayoutEntry[] {
  const defaults = getDefaultEntries();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaults;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return defaults;

    const validIds = new Set(MICRO_APPS.map((app) => app.id));
    const seen = new Set<string>();
    const hydrated: LauncherLayoutEntry[] = [];

    for (const item of parsed) {
      if (
        item &&
        typeof item === 'object' &&
        typeof (item as LauncherLayoutEntry).id === 'string' &&
        validIds.has((item as LauncherLayoutEntry).id) &&
        !seen.has((item as LauncherLayoutEntry).id)
      ) {
        const entry = item as LauncherLayoutEntry;
        seen.add(entry.id);
        hydrated.push({ id: entry.id, pinned: Boolean(entry.pinned) });
      }
    }

    for (const def of defaults) {
      if (!seen.has(def.id)) {
        hydrated.push(def);
      }
    }

    return hydrated.length > 0 ? hydrated : defaults;
  } catch {
    return defaults;
  }
}

function saveEntries(entries: LauncherLayoutEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch {
    // Ignore storage write failures.
  }
}

export function useLauncherLayout(badgeCounts: Record<string, number>) {
  const [entries, setEntries] = useState<LauncherLayoutEntry[]>(loadEntries);

  const apps: LauncherAppItem[] = useMemo(() => {
    const appMap = new Map(MICRO_APPS.map((app) => [app.id, app]));
    return entries
      .map((entry) => {
        const def = appMap.get(entry.id);
        if (!def) return null;
        return {
          ...def,
          pinned: entry.pinned,
          badge: badgeCounts[def.id] ?? 0,
        };
      })
      .filter((item): item is LauncherAppItem => item !== null);
  }, [entries, badgeCounts]);

  const togglePin = useCallback((appId: string) => {
    setEntries((prev) => {
      const next = prev.map((item) =>
        item.id === appId ? { ...item, pinned: !item.pinned } : item
      );
      saveEntries(next);
      return next;
    });
  }, []);

  const moveApp = useCallback((activeId: string, overId: string) => {
    setEntries((prev) => {
      const fromIdx = prev.findIndex((item) => item.id === activeId);
      if (fromIdx === -1) return prev;

      if (overId === 'zone-pinned' || overId === 'zone-main') {
        const targetPinned = overId === 'zone-pinned';
        const next = prev.map((item) =>
          item.id === activeId ? { ...item, pinned: targetPinned } : item
        );
        saveEntries(next);
        return next;
      }

      const toIdx = prev.findIndex((item) => item.id === overId);
      if (toIdx === -1 || fromIdx === toIdx) return prev;

      const copy = [...prev];
      const [moved] = copy.splice(fromIdx, 1);
      const updated = { ...moved, pinned: prev[toIdx].pinned };
      copy.splice(toIdx, 0, updated);
      saveEntries(copy);
      return copy;
    });
  }, []);

  const resetLayout = useCallback(() => {
    const defaults = getDefaultEntries();
    saveEntries(defaults);
    setEntries(defaults);
  }, []);

  return {
    apps,
    togglePin,
    moveApp,
    resetLayout,
  };
}
