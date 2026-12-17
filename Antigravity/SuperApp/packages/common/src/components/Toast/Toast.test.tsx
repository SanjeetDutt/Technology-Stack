import { render, screen } from '@testing-library/react';
import { Toast } from './Toast';

describe('Toast', () => {
    it('renders status toast message', () => {
        render(<Toast message="Saved monitor" />);
        expect(screen.getByRole('status')).toHaveTextContent('Saved monitor');
    });
});
