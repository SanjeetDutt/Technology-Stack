import { fireEvent, render, screen } from '@testing-library/react';
import { StickyTopBar } from './StickyTopBar';

describe('StickyTopBar', () => {
    it('renders title, optional back button, and theme toggle', () => {
        const onBack = vi.fn();
        const onToggleTheme = vi.fn();
        render(
            <StickyTopBar
                title="WebWatch"
                icon="monitoring"
                onBack={onBack}
                isDark={false}
                onToggleTheme={onToggleTheme}
            />
        );

        expect(screen.getByText('WebWatch')).toBeInTheDocument();
        fireEvent.click(screen.getByRole('button', { name: 'Back to SuperApp Launcher' }));
        expect(onBack).toHaveBeenCalledTimes(1);

        fireEvent.click(screen.getByRole('switch', { name: 'Toggle dark theme' }));
        expect(onToggleTheme).toHaveBeenCalledTimes(1);
    });
});
