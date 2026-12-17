import {
    initialLauncherState,
    launcherReducer,
    reorderApps,
    resetLauncherLayout,
    setSearchQuery,
    toggleAppPin,
    toggleEditMode,
} from './launcher.slice';

describe('launcher.slice', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('toggles pin, reorders across zones, filters query, and resets default layout', () => {
        let state = launcherReducer(initialLauncherState, toggleAppPin('notes'));
        expect(state.apps.find((a) => a.id === 'notes')?.pinned).toBe(false);

        state = launcherReducer(
            state,
            reorderApps({ sourceId: 'bookmarks', targetId: 'zone-pinned' })
        );
        expect(state.apps.find((a) => a.id === 'bookmarks')?.pinned).toBe(true);

        state = launcherReducer(state, setSearchQuery('web'));
        expect(state.searchQuery).toBe('web');

        state = launcherReducer(state, toggleEditMode());
        expect(state.editMode).toBe(true);

        state = launcherReducer(state, resetLauncherLayout());
        expect(state.apps.find((a) => a.id === 'notes')?.pinned).toBe(true);
        expect(state.apps.find((a) => a.id === 'bookmarks')?.pinned).toBe(false);
    });
});
