import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { LocalStorageAdapter, type IStorageAdapter } from '@superapp/integration';

export type ThemePreference = 'light' | 'dark' | 'system';

const THEME_STORAGE_KEY = 'superapp_theme_v1';
const storage: IStorageAdapter = new LocalStorageAdapter();

function getSystemDark(): boolean {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
        return false;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function readThemePreference(): ThemePreference {
    try {
        if (typeof window === 'undefined' || !window.localStorage) {
            return 'system';
        }
        const raw = window.localStorage.getItem(THEME_STORAGE_KEY);
        if (raw === 'light' || raw === 'dark' || raw === 'system') {
            return raw;
        }
    } catch {
        // Ignore storage read failures.
    }
    return 'system';
}

export interface ShellToastState {
    message: string;
    icon: string;
    position: 'bottom-right' | 'bottom-left';
}

export interface ShellState {
    themePreference: ThemePreference;
    systemPrefersDark: boolean;
    isOffline: boolean;
    syncPending: boolean;
    swUpdateReady: boolean;
    toast: ShellToastState | null;
}

export const initialShellState: ShellState = {
    themePreference: readThemePreference(),
    systemPrefersDark: getSystemDark(),
    isOffline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
    syncPending: false,
    swUpdateReady: false,
    toast: null,
};

export const shellSlice = createSlice({
    name: 'shell',
    initialState: initialShellState,
    reducers: {
        setThemePreference(state, action: PayloadAction<ThemePreference>) {
            state.themePreference = action.payload;
            if (action.payload === 'system') {
                storage.removeItem(THEME_STORAGE_KEY);
            } else {
                try {
                    if (typeof window !== 'undefined' && window.localStorage) {
                        window.localStorage.setItem(THEME_STORAGE_KEY, action.payload);
                    }
                } catch {
                    // Ignore storage write errors.
                }
            }
        },
        setSystemPrefersDark(state, action: PayloadAction<boolean>) {
            state.systemPrefersDark = action.payload;
        },
        setOfflineStatus(state, action: PayloadAction<boolean>) {
            state.isOffline = action.payload;
            if (action.payload) {
                state.syncPending = true;
            }
        },
        setSyncPending(state, action: PayloadAction<boolean>) {
            state.syncPending = action.payload;
        },
        setSwUpdateReady(state, action: PayloadAction<boolean>) {
            state.swUpdateReady = action.payload;
        },
        showShellToast(state, action: PayloadAction<ShellToastState>) {
            state.toast = action.payload;
        },
        clearShellToast(state) {
            state.toast = null;
        },
    },
});

export const {
    setThemePreference,
    setSystemPrefersDark,
    setOfflineStatus,
    setSyncPending,
    setSwUpdateReady,
    showShellToast,
    clearShellToast,
} = shellSlice.actions;

export const selectIsDarkTheme = (state: { shell: ShellState }): boolean =>
    state.shell.themePreference === 'dark' ||
    (state.shell.themePreference === 'system' && state.shell.systemPrefersDark);

export const shellReducer = shellSlice.reducer;
