import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import {
    DEFAULT_MICRO_APPS,
    loadLauncherApps,
    saveLauncherApps,
} from '../services/launcherRegistry';
import type { MicroAppRecord } from '../types/launcher.types';

export interface LauncherState {
    apps: MicroAppRecord[];
    editMode: boolean;
    searchQuery: string;
}

export const initialLauncherState: LauncherState = {
    apps: loadLauncherApps(),
    editMode: false,
    searchQuery: '',
};

export const launcherSlice = createSlice({
    name: 'launcher',
    initialState: initialLauncherState,
    reducers: {
        setSearchQuery(state, action: PayloadAction<string>) {
            state.searchQuery = action.payload;
        },
        toggleEditMode(state) {
            state.editMode = !state.editMode;
        },
        setEditMode(state, action: PayloadAction<boolean>) {
            state.editMode = action.payload;
        },
        toggleAppPin(state, action: PayloadAction<string>) {
            state.apps = state.apps.map((app) =>
                app.id === action.payload ? { ...app, pinned: !app.pinned } : app
            );
            saveLauncherApps(state.apps);
        },
        reorderApps(state, action: PayloadAction<{ sourceId: string; targetId: string }>) {
            const { sourceId, targetId } = action.payload;
            if (sourceId === targetId) return;

            const fromIdx = state.apps.findIndex((app) => app.id === sourceId);
            if (fromIdx === -1) return;

            if (targetId === 'zone-pinned' || targetId === 'zone-main') {
                const targetPinned = targetId === 'zone-pinned';
                state.apps = state.apps.map((app) =>
                    app.id === sourceId ? { ...app, pinned: targetPinned } : app
                );
                saveLauncherApps(state.apps);
                return;
            }

            const toIdx = state.apps.findIndex((app) => app.id === targetId);
            if (toIdx === -1) return;

            const next = [...state.apps];
            const [moved] = next.splice(fromIdx, 1);
            if (!moved) return;
            const targetPinned = state.apps[toIdx]?.pinned ?? moved.pinned;
            next.splice(toIdx, 0, { ...moved, pinned: targetPinned });
            state.apps = next;
            saveLauncherApps(state.apps);
        },
        resetLauncherLayout(state) {
            state.apps = DEFAULT_MICRO_APPS.map((app) => ({ ...app }));
            saveLauncherApps(state.apps);
        },
    },
});

export const {
    setSearchQuery,
    toggleEditMode,
    setEditMode,
    toggleAppPin,
    reorderApps,
    resetLauncherLayout,
} = launcherSlice.actions;

export const launcherReducer = launcherSlice.reducer;
