import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { launcherReducer } from '../../store/launcher.slice';
import { DashboardView } from './DashboardView';

function renderDashboard(onNotify = vi.fn()) {
    const store = configureStore({
        reducer: {
            launcher: launcherReducer,
        },
    });
    return {
        onNotify,
        ...render(
            <Provider store={store}>
                <MemoryRouter>
                    <DashboardView
                        isDark={false}
                        onToggleTheme={vi.fn()}
                        badgeCounts={{ webwatch: 3 }}
                        onNotify={onNotify}
                    />
                </MemoryRouter>
            </Provider>
        ),
    };
}

describe('DashboardView', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('renders pinned and placeholder apps, filters by search, and shows toast for placeholder clicks', async () => {
        const { onNotify } = renderDashboard();

        expect(await screen.findByText('WebWatch')).toBeInTheDocument();
        expect(screen.getByText('2 pinned')).toBeInTheDocument();
        expect(screen.getByText('6 apps')).toBeInTheDocument();
        expect(screen.getAllByText('SOON').length).toBeGreaterThan(0);

        fireEvent.click(screen.getByText('Notes'));
        expect(onNotify).toHaveBeenCalledWith('Notes is coming soon', 'open_in_new');

        const search = screen.getByPlaceholderText('Filter micro-apps...');
        fireEvent.change(search, { target: { value: 'WebWatch' } });
        expect(screen.getByText('1 pinned')).toBeInTheDocument();
        expect(screen.getByText('0 apps')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Clear search' }));
        expect(screen.getByText('6 apps')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: /edit layout/i }));
        expect(screen.getByRole('button', { name: /reset default layout/i })).toBeInTheDocument();
    });
});
