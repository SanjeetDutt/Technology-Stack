import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { ErrorBoundary } from './ErrorBoundary';

const Thrower = ({ shouldThrow }: { shouldThrow: boolean }) => {
    if (shouldThrow) {
        throw new Error('Render crash');
    }
    return <div>Recovered content</div>;
};

describe('ErrorBoundary', () => {
    it('catches render errors, logs structured details, and recovers on retry', () => {
        const logger = vi.fn();
        const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

        const Wrapper = () => {
            const [broken, setBroken] = useState(true);
            return (
                <div>
                    <button type="button" onClick={() => setBroken(false)}>
                        Fix
                    </button>
                    <ErrorBoundary moduleName="WebWatch" onErrorLogged={logger}>
                        <Thrower shouldThrow={broken} />
                    </ErrorBoundary>
                </div>
            );
        };

        render(<Wrapper />);
        expect(screen.getByRole('alert')).toHaveTextContent('WebWatch failed to render');
        expect(logger).toHaveBeenCalledWith(
            expect.objectContaining({ moduleName: 'WebWatch', message: 'Render crash' })
        );

        fireEvent.click(screen.getByRole('button', { name: 'Fix' }));
        fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
        expect(screen.getByText('Recovered content')).toBeInTheDocument();

        consoleSpy.mockRestore();
    });
});
