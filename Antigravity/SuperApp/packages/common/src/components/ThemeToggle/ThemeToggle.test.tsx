import { fireEvent, render, screen } from '@testing-library/react';
import { ThemeToggle } from './ThemeToggle';

describe('ThemeToggle', () => {
    it('reflects aria-checked state and invokes onToggle', () => {
        const onToggle = vi.fn();
        const { rerender } = render(<ThemeToggle isDark={false} onToggle={onToggle} />);
        const toggle = screen.getByRole('switch', { name: 'Toggle dark theme' });

        expect(toggle).toHaveAttribute('aria-checked', 'false');
        fireEvent.click(toggle);
        expect(onToggle).toHaveBeenCalledTimes(1);

        rerender(<ThemeToggle isDark onToggle={onToggle} />);
        expect(toggle).toHaveAttribute('aria-checked', 'true');
    });
});
