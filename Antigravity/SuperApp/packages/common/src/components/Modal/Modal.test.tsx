import { fireEvent, render, screen } from '@testing-library/react';
import { Modal } from './Modal';

describe('Modal', () => {
    it('opens dialog and calls onClose from close button', () => {
        const onClose = vi.fn();
        render(
            <Modal isOpen title="Add Website Monitor" subtitle="Enter details" onClose={onClose}>
                <p>Modal content</p>
            </Modal>
        );

        expect(screen.getByRole('dialog')).toHaveAttribute('open');
        expect(screen.getByText('Modal content')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Close dialog' }));
        expect(onClose).toHaveBeenCalledTimes(1);
    });
});
