import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { SEEDED_MONITORS } from '@superapp/integration';
import { WatchFormModal } from './WatchFormModal';

describe('WatchFormModal', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('validates label uniqueness and URL with 300ms debounce and shows 24h cron notice', () => {
        const onSave = vi.fn();
        render(
            <WatchFormModal
                isOpen
                editingMonitor={null}
                existingMonitors={[...SEEDED_MONITORS]}
                secondsRemaining={134}
                onClose={vi.fn()}
                onSave={onSave}
            />
        );

        expect(screen.getByText('Cron jobs will run once in every 24 hours.')).toBeInTheDocument();
        expect(screen.getByText('02:14')).toBeInTheDocument();

        const saveBtn = screen.getByRole('button', { name: 'Save Monitor' });
        expect(saveBtn).toBeDisabled();

        const labelInput = screen.getByLabelText('Label');
        const urlInput = screen.getByLabelText('Target URL');

        fireEvent.change(labelInput, { target: { value: 'linear changelog' } });
        act(() => {
            vi.advanceTimersByTime(300);
        });
        expect(
            screen.getByText('This label already exists. Choose a unique label.')
        ).toBeInTheDocument();

        fireEvent.change(labelInput, { target: { value: 'Figma Releases' } });
        fireEvent.change(urlInput, { target: { value: 'not-valid' } });
        act(() => {
            vi.advanceTimersByTime(300);
        });
        expect(
            screen.getByText('Enter a valid URL starting with http:// or https://.')
        ).toBeInTheDocument();

        fireEvent.change(urlInput, { target: { value: 'https://www.figma.com/release-notes' } });
        act(() => {
            vi.advanceTimersByTime(300);
        });
        expect(saveBtn).toBeEnabled();

        fireEvent.click(saveBtn);
        expect(onSave).toHaveBeenCalledWith(
            {
                label: 'Figma Releases',
                url: 'https://www.figma.com/release-notes',
            },
            null
        );
    });

    it('pre-fills fields when editing an existing monitor', () => {
        const first = SEEDED_MONITORS[0];
        if (!first) throw new Error('Expected seeded monitor');

        render(
            <WatchFormModal
                isOpen
                editingMonitor={first}
                existingMonitors={[...SEEDED_MONITORS]}
                secondsRemaining={100}
                onClose={vi.fn()}
                onSave={vi.fn()}
            />
        );

        const dialog = screen.getByRole('dialog');
        expect(within(dialog).getByLabelText('Label')).toHaveValue(first.label);
        expect(within(dialog).getByLabelText('Target URL')).toHaveValue(first.url);
        expect(within(dialog).getByRole('button', { name: 'Update Monitor' })).toBeEnabled();
    });
});
