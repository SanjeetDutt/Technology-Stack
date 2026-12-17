import { render, screen } from '@testing-library/react';
import { SkeletonLoader } from './SkeletonLoader';

describe('SkeletonLoader', () => {
    it('renders accessible busy status for launcher and webwatch variants', () => {
        const { rerender } = render(<SkeletonLoader variant="launcher" label="Loading launcher" />);
        expect(screen.getByRole('status', { name: 'Loading launcher' })).toHaveAttribute(
            'aria-busy',
            'true'
        );

        rerender(<SkeletonLoader variant="webwatch" label="Loading monitors" />);
        expect(screen.getByRole('status', { name: 'Loading monitors' })).toBeInTheDocument();
    });
});
