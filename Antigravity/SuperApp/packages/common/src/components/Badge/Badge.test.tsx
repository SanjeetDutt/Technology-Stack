import { render, screen } from '@testing-library/react';
import { Badge } from './Badge';

describe('Badge', () => {
    it('renders status variants and numeric/dot badges', () => {
        render(
            <div>
                <Badge variant="success">Changes Detected</Badge>
                <Badge variant="error">Error</Badge>
                <Badge variant="numeric">3</Badge>
                <Badge variant="dot" ariaLabel="Live" />
            </div>
        );

        expect(screen.getByText('Changes Detected')).toBeInTheDocument();
        expect(screen.getByText('Error')).toBeInTheDocument();
        expect(screen.getByText('3')).toBeInTheDocument();
        expect(screen.getByRole('status', { name: 'Live' })).toBeInTheDocument();
    });
});
