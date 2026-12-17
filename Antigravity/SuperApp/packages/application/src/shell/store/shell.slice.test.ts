import {
    initialShellState,
    selectIsDarkTheme,
    setOfflineStatus,
    setSwUpdateReady,
    setSyncPending,
    setThemePreference,
    shellReducer,
    showShellToast,
    clearShellToast,
} from './shell.slice';

describe('shell.slice', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('manages theme preference, offline/sync flags, SW update prompt, and toast', () => {
        let state = shellReducer(initialShellState, setThemePreference('dark'));
        expect(selectIsDarkTheme({ shell: state })).toBe(true);
        expect(localStorage.getItem('superapp_theme_v1')).toBe('dark');

        state = shellReducer(state, setOfflineStatus(true));
        expect(state.isOffline).toBe(true);
        expect(state.syncPending).toBe(true);

        state = shellReducer(state, setSyncPending(false));
        expect(state.syncPending).toBe(false);

        state = shellReducer(state, setSwUpdateReady(true));
        expect(state.swUpdateReady).toBe(true);

        state = shellReducer(
            state,
            showShellToast({ message: 'Synced', icon: 'info', position: 'bottom-right' })
        );
        expect(state.toast?.message).toBe('Synced');

        state = shellReducer(state, clearShellToast());
        expect(state.toast).toBeNull();
    });
});
