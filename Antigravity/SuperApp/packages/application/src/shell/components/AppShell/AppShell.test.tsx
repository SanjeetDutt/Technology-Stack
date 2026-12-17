import { act, fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { createAppStore } from '../../../store/store';
import { setOfflineStatus, setSwUpdateReady } from '../../store/shell.slice';
import { AppShell } from './AppShell';

function renderShell(initialPath = '/') {
    const store = createAppStore();
    return {
        store,
        ...render(
            <Provider store={store}>
                <MemoryRouter initialEntries={[initialPath]}>
                    <AppShell enableServiceWorker={false} />
                </MemoryRouter>
            </Provider>
        ),
    };
}

describe('AppShell', () => {
    beforeEach(() => {
        localStorage.clear();
        document.documentElement.classList.remove('dark');
    });

    it('lazy-loads DashboardView and navigates to WebWatch with synchronized badge and theme state', async () => {
        const { store } = renderShell('/');

        expect(await screen.findByText('WebWatch')).toBeInTheDocument();
        expect(screen.getByText('3')).toBeInTheDocument();

        // Toggle dark theme in shell
        fireEvent.click(screen.getByRole('switch', { name: /toggle dark theme/i }));
        expect(document.documentElement).toHaveClass('dark');

        // Navigate to WebWatch by clicking tile
        fireEvent.click(screen.getByText('WebWatch'));
        expect(await screen.findByText('WebWatch Monitors')).toBeInTheDocument();

        // Offline and SW update banners render in shell
        act(() => {
            store.dispatch(setOfflineStatus(true));
            store.dispatch(setSwUpdateReady(true));
        });
        expect(await screen.findByText(/offline mode/i)).toBeInTheDocument();
        expect(screen.getByText(/a new version of superapp is ready/i)).toBeInTheDocument();
    });
});
