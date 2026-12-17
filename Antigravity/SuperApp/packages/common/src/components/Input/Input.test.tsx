import { fireEvent, render, screen } from '@testing-library/react';
import { Input } from './Input';

describe('Input', () => {
    it('renders accessible label and validation feedback', () => {
        const onChange = vi.fn();
        render(
            <Input
                id="label-field"
                label="Label"
                value=""
                onChange={onChange}
                validationStatus="error"
                feedbackMessage="Label is required."
            />
        );

        const input = screen.getByLabelText('Label');
        fireEvent.change(input, { target: { value: 'Test' } });
        expect(onChange).toHaveBeenCalled();
        expect(screen.getByText('Label is required.')).toBeInTheDocument();
    });
});
