import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { SEEDED_MONITORS } from '@superapp/integration';
import { webWatchService } from '../services/webwatchService';
import type { IMonitorPayload, IMonitorRecord, KpiFilter } from '../types/webwatch.types';

export const CRON_CYCLE_SECONDS = 300;

export interface WebWatchState {
    monitors: IMonitorRecord[];
    activeFilter: KpiFilter;
    searchQuery: string;
    secondsRemaining: number;
    loading: boolean;
    error: string | null;
}

export const initialWebWatchState: WebWatchState = {
    monitors: SEEDED_MONITORS.map((item) => ({ ...item })),
    activeFilter: 'all',
    searchQuery: '',
    secondsRemaining: 134,
    loading: false,
    error: null,
};

export const fetchMonitorsThunk = createAsyncThunk('webwatch/fetchMonitors', async () =>
    webWatchService.fetchMonitors()
);

export const createMonitorThunk = createAsyncThunk(
    'webwatch/createMonitor',
    async (payload: IMonitorPayload) => webWatchService.createMonitor(payload)
);

export const updateMonitorThunk = createAsyncThunk(
    'webwatch/updateMonitor',
    async ({ id, payload }: { id: string; payload: IMonitorPayload }) =>
        webWatchService.updateMonitor(id, payload)
);

export const deleteMonitorThunk = createAsyncThunk('webwatch/deleteMonitor', async (id: string) => {
    await webWatchService.deleteMonitor(id);
    return id;
});

export const markMonitorSeenThunk = createAsyncThunk(
    'webwatch/markMonitorSeen',
    async (id: string) => webWatchService.markMonitorSeen(id)
);

export const resetMonitorThunk = createAsyncThunk('webwatch/resetMonitor', async (id: string) =>
    webWatchService.resetMonitor(id)
);

export const toggleMonitorPauseThunk = createAsyncThunk(
    'webwatch/toggleMonitorPause',
    async (id: string) => webWatchService.toggleMonitorPause(id)
);

export const triggerCronCheckThunk = createAsyncThunk('webwatch/triggerCronCheck', async () =>
    webWatchService.triggerCronCheck()
);

export const webWatchSlice = createSlice({
    name: 'webwatch',
    initialState: initialWebWatchState,
    reducers: {
        setActiveFilter(state, action: PayloadAction<KpiFilter>) {
            state.activeFilter = action.payload;
        },
        setMonitorSearchQuery(state, action: PayloadAction<string>) {
            state.searchQuery = action.payload;
        },
        tickCountdown(state) {
            state.secondsRemaining =
                state.secondsRemaining > 0 ? state.secondsRemaining - 1 : CRON_CYCLE_SECONDS;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchMonitorsThunk.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMonitorsThunk.fulfilled, (state, action) => {
                state.loading = false;
                state.monitors = action.payload;
            })
            .addCase(fetchMonitorsThunk.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message ?? 'Failed to load monitors.';
            })
            .addCase(createMonitorThunk.fulfilled, (state, action) => {
                state.monitors = [action.payload, ...state.monitors];
            })
            .addCase(updateMonitorThunk.fulfilled, (state, action) => {
                state.monitors = state.monitors.map((item) =>
                    item.id === action.payload.id ? action.payload : item
                );
            })
            .addCase(deleteMonitorThunk.fulfilled, (state, action) => {
                state.monitors = state.monitors.filter((item) => item.id !== action.payload);
            })
            .addCase(markMonitorSeenThunk.fulfilled, (state, action) => {
                state.monitors = state.monitors.map((item) =>
                    item.id === action.payload.id ? action.payload : item
                );
            })
            .addCase(resetMonitorThunk.fulfilled, (state, action) => {
                state.monitors = state.monitors.map((item) =>
                    item.id === action.payload.id ? action.payload : item
                );
            })
            .addCase(toggleMonitorPauseThunk.fulfilled, (state, action) => {
                state.monitors = state.monitors.map((item) =>
                    item.id === action.payload.id ? action.payload : item
                );
            })
            .addCase(triggerCronCheckThunk.fulfilled, (state, action) => {
                state.monitors = action.payload;
                state.secondsRemaining = CRON_CYCLE_SECONDS;
            });
    },
});

export const { setActiveFilter, setMonitorSearchQuery, tickCountdown } = webWatchSlice.actions;

export const selectChangesDetectedCount = (state: { webwatch: WebWatchState }): number =>
    state.webwatch.monitors.filter((m) => m.status === 'changed').length;

export const webWatchReducer = webWatchSlice.reducer;
