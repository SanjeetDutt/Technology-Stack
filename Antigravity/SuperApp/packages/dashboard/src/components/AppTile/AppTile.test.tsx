import { fireEvent, render, screen } from '@testing-library/react';
import { AppTile } from './AppTile';

describe('AppTile', () => {
    it('renders active app with badge and placeholder app with SOON pill', () => {
        const onOpenApp = vi.fn();
        const onTogglePin = vi.fn();
        const onDragStartApp = vi.fn();
        const onDropOnApp = vi.fn();

        const { rerender } = render(
            <AppTile
                app={{
                    id: 'webwatch',
                    title: 'WebWatch',
                    icon: 'monitoring',
                    active: true,
                    pinned: true,
                    route: '/apps/webwatch',
                }}
                badgeCount={3}
                editMode={false}
                onOpenApp={onOpenApp}
                onTogglePin={onTogglePin}
                onDragStartApp={onDragStartApp}
                onDropOnApp={onDropOnApp}
            />
        );

        expect(screen.getByText('WebWatch')).toBeInTheDocument();
        expect(screen.getByText('3')).toBeInTheDocument();
        fireEvent.click(screen.getByText('WebWatch'));
        expect(onOpenApp).toHaveBeenCalledTimes(1);

        fireEvent.click(screen.getByRole('button', { name: 'Unpin WebWatch' }));
        expect(onTogglePin).toHaveBeenCalledWith('webwatch');

        rerender(
            <AppTile
                app={{
                    id: 'notes',
                    title: 'Notes',
                    icon: 'edit_note',
                    active: false,
                    pinned: true,
                    route: '/apps/notes',
                }}
                badgeCount={0}
                editMode={false}
                onOpenApp={onOpenApp}
                onTogglePin={onTogglePin}
                onDragStartApp={onDragStartApp}
                onDropOnApp={onDropOnApp}
            />
        );
        expect(screen.getByText('SOON')).toBeInTheDocument();
    });
});
