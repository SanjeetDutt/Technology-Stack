import { configureStore } from '@reduxjs/toolkit';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter } from 'react-router-dom';
import { webWatchReducer } from '../../store/webwatch.slice';
import { WebWatchView } from './WebWatchView';

function renderWebWatch(onNotify = vi.fn()) {
    const store = configureStore({
        reducer: {
            webwatch: webWatchReducer,
        },
    });
    return {
        onNotify,
        ...render(
            <Provider store={store}>
                <MemoryRouter>
                    <WebWatchView isDark={false} onToggleTheme={vi.fn()} onNotify={onNotify} />
                </MemoryRouter>
            </Provider>
        ),
    };
}

describe('WebWatchView', () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it('filters by KPI tiles and search, falls back to initials on favicon error, and runs actions', async () => {
        const { onNotify } = renderWebWatch();

        expect(await screen.findByText('Linear Changelog')).toBeInTheDocument();
        expect(screen.getByText('7 sites')).toBeInTheDocument();

        // KPI filter: Changes Detected
        fireEvent.click(screen.getByRole('button', { name: /changes detected/i }));
        expect(screen.getByText('3 sites')).toBeInTheDocument();

        // KPI filter: Failed Checks
        fireEvent.click(screen.getByRole('button', { name: /failed checks/i }));
        expect(screen.getByText('1 site')).toBeInTheDocument();

        // Reset to Active Monitors and search
        fireEvent.click(screen.getByRole('button', { name: /active monitors/i }));
        expect(screen.getByText('7 sites')).toBeInTheDocument();

        fireEvent.change(screen.getByPlaceholderText('Search by label or domain name...'), {
            target: { value: 'stripe.com' },
        });
        expect(screen.getByText('1 site')).toBeInTheDocument();

        fireEvent.change(screen.getByPlaceholderText('Search by label or domain name...'), {
            target: { value: '' },
        });

        // Favicon fallback to 2-letter initials
        const images = document.querySelectorAll('img');
        expect(images.length).toBeGreaterThan(0);
        const firstImg = images[0];
        if (!firstImg) throw new Error('Expected favicon img');
        fireEvent.error(firstImg);
        expect(screen.getByText('LC')).toBeInTheDocument();

        // Mark as Seen
        const markSeenBtns = screen.getAllByRole('button', { name: 'Mark as Seen' });
        const firstBtn = markSeenBtns[0];
        if (!firstBtn) throw new Error('Expected Mark as Seen button');
        fireEvent.click(firstBtn);
        await waitFor(() => {
            expect(onNotify).toHaveBeenCalledWith(
                'Marked Linear Changelog as seen',
                'info',
                'bottom-left'
            );
        });

        // Reset & Recheck confirmation modal
        fireEvent.click(
            screen.getByRole('button', { name: 'Reset and recheck OpenAI Status API' })
        );
        const resetDialog = await screen.findByRole('alertdialog');
        fireEvent.click(within(resetDialog).getByRole('button', { name: /reset & recheck/i }));
        await waitFor(() => {
            expect(onNotify).toHaveBeenCalledWith(
                'Reset OpenAI Status API to No Changes',
                'info',
                'bottom-left'
            );
        });

        // Trigger Cron modal
        fireEvent.click(screen.getByRole('button', { name: /next check/i }));
        const cronDialog = await screen.findByRole('dialog');
        fireEvent.click(within(cronDialog).getByRole('button', { name: 'Trigger Now' }));
        await waitFor(() => {
            expect(onNotify).toHaveBeenCalledWith(
                'Triggered cron check for all active monitors',
                'info',
                'bottom-left'
            );
        });

        // Delete monitor
        fireEvent.click(screen.getByRole('button', { name: 'Delete Cloudflare Pricing' }));
        expect(await screen.findByText('6 sites')).toBeInTheDocument();
    });
});
