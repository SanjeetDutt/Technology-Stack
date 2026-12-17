import { fireEvent, render, screen } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
    it('invokes onClick when enabled and respects disabled state', () => {
        const handleClick = vi.fn();
        const { rerender } = render(
            <Button variant="primary" onClick={handleClick}>
                Save
            </Button>
        );

        fireEvent.click(screen.getByRole('button', { name: 'Save' }));
        expect(handleClick).toHaveBeenCalledTimes(1);

        rerender(
            <Button variant="primary" disabled onClick={handleClick}>
                Save
            </Button>
        );
        expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    });
});
