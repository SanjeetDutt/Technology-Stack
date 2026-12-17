import { LocalStorageAdapter, type IStorageAdapter } from '@superapp/integration';
import type { LauncherLayoutEntry, MicroAppRecord } from '../types/launcher.types';

const LAUNCHER_STORAGE_KEY = 'superapp_launcher_layout_v1';

export const DEFAULT_MICRO_APPS: readonly MicroAppRecord[] = [
    {
        id: 'webwatch',
        title: 'WebWatch',
        icon: 'monitoring',
        active: true,
        pinned: true,
        route: '/apps/webwatch',
    },
    {
        id: 'notes',
        title: 'Notes',
        icon: 'edit_note',
        active: false,
        pinned: true,
        route: '/apps/notes',
    },
    {
        id: 'expense-tracker',
        title: 'Expenses',
        icon: 'account_balance_wallet',
        active: false,
        pinned: false,
        route: '/apps/expenses',
    },
    {
        id: 'bookmarks',
        title: 'Bookmarks',
        icon: 'bookmarks',
        active: false,
        pinned: false,
        route: '/apps/bookmarks',
    },
    {
        id: 'habit-log',
        title: 'Habit Log',
        icon: 'check_circle',
        active: false,
        pinned: false,
        route: '/apps/habits',
    },
    {
        id: 'pomodoro',
        title: 'Focus Timer',
        icon: 'timer',
        active: false,
        pinned: false,
        route: '/apps/timer',
    },
    {
        id: 'snippets',
        title: 'Snippets',
        icon: 'code_blocks',
        active: false,
        pinned: false,
        route: '/apps/snippets',
    },
    {
        id: 'rss-reader',
        title: 'Feed Reader',
        icon: 'rss_feed',
        active: false,
        pinned: false,
        route: '/apps/feeds',
    },
];

const defaultStorage: IStorageAdapter = new LocalStorageAdapter();

export function loadLauncherApps(storage: IStorageAdapter = defaultStorage): MicroAppRecord[] {
    const saved = storage.getItem<LauncherLayoutEntry[]>(LAUNCHER_STORAGE_KEY);
    if (!Array.isArray(saved) || saved.length === 0) {
        return DEFAULT_MICRO_APPS.map((app) => ({ ...app }));
    }

    const appMap = new Map(DEFAULT_MICRO_APPS.map((app) => [app.id, app]));
    const seen = new Set<string>();
    const hydrated: MicroAppRecord[] = [];

    for (const entry of saved) {
        if (!entry || typeof entry.id !== 'string' || seen.has(entry.id)) continue;
        const base = appMap.get(entry.id);
        if (!base) continue;
        seen.add(entry.id);
        hydrated.push({
            ...base,
            pinned: Boolean(entry.pinned),
        });
    }

    for (const def of DEFAULT_MICRO_APPS) {
        if (!seen.has(def.id)) {
            hydrated.push({ ...def });
        }
    }

    return hydrated;
}

export function saveLauncherApps(
    apps: readonly MicroAppRecord[],
    storage: IStorageAdapter = defaultStorage
): void {
    const entries: LauncherLayoutEntry[] = apps.map((app) => ({
        id: app.id,
        pinned: app.pinned,
    }));
    storage.setItem(LAUNCHER_STORAGE_KEY, entries);
}
