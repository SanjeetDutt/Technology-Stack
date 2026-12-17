import { configureStore } from '@reduxjs/toolkit';
import {
    CRON_CYCLE_SECONDS,
    createMonitorThunk,
    deleteMonitorThunk,
    markMonitorSeenThunk,
    resetMonitorThunk,
    selectChangesDetectedCount,
    setActiveFilter,
    setMonitorSearchQuery,
    tickCountdown,
    triggerCronCheckThunk,
    webWatchReducer,
} from './webwatch.slice';

function createTestStore() {
    return configureStore({
        reducer: {
            webwatch: webWatchReducer,
        },
    });
}

describe('webwatch.slice', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('manages filters, search, countdown ticks, and CRUD thunks', async () => {
        const store = createTestStore();

        expect(selectChangesDetectedCount(store.getState())).toBe(3);

        store.dispatch(setActiveFilter('changed'));
        expect(store.getState().webwatch.activeFilter).toBe('changed');

        store.dispatch(setMonitorSearchQuery('linear'));
        expect(store.getState().webwatch.searchQuery).toBe('linear');

        const initialSeconds = store.getState().webwatch.secondsRemaining;
        store.dispatch(tickCountdown());
        expect(store.getState().webwatch.secondsRemaining).toBe(initialSeconds - 1);

        const created = await store
            .dispatch(
                createMonitorThunk({
                    label: 'Figma Releases',
                    url: 'https://www.figma.com/release-notes',
                })
            )
            .unwrap();
        expect(store.getState().webwatch.monitors).toHaveLength(8);

        await store.dispatch(markMonitorSeenThunk('m1')).unwrap();
        expect(selectChangesDetectedCount(store.getState())).toBe(2);

        await store.dispatch(resetMonitorThunk('m7')).unwrap();
        expect(store.getState().webwatch.monitors.find((m) => m.id === 'm7')?.status).toBe(
            'no_changes'
        );

        await store.dispatch(triggerCronCheckThunk()).unwrap();
        expect(store.getState().webwatch.secondsRemaining).toBe(CRON_CYCLE_SECONDS);

        await store.dispatch(deleteMonitorThunk(created.id)).unwrap();
        expect(store.getState().webwatch.monitors).toHaveLength(7);
    });
});
