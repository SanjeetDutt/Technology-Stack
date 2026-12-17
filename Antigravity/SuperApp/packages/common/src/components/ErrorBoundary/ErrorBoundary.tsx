import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from '../Button';
import { Icon } from '../Icon';
import styles from './ErrorBoundary.module.less';

export interface ErrorBoundaryProps {
    moduleName: string;
    onErrorLogged?: (details: { moduleName: string; message: string; stack?: string }) => void;
    children: ReactNode;
}

interface ErrorBoundaryState {
    hasError: boolean;
    errorMessage: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
    public constructor(props: ErrorBoundaryProps) {
        super(props);
        this.state = {
            hasError: false,
            errorMessage: '',
        };
    }

    public static getDerivedStateFromError(error: Error): ErrorBoundaryState {
        return {
            hasError: true,
            errorMessage: error.message || 'An unexpected error occurred.',
        };
    }

    public componentDidCatch(error: Error, info: ErrorInfo): void {
        const { moduleName, onErrorLogged } = this.props;
        if (onErrorLogged) {
            onErrorLogged({
                moduleName,
                message: error.message,
                stack: info.componentStack ?? error.stack,
            });
        } else {
            console.error(`[ErrorBoundary:${moduleName}]`, error.message, info.componentStack);
        }
    }

    private handleRetry = (): void => {
        this.setState({ hasError: false, errorMessage: '' });
    };

    public render(): ReactNode {
        const { moduleName, children } = this.props;
        const { hasError, errorMessage } = this.state;

        if (!hasError) {
            return children;
        }

        return (
            <section role="alert" className={styles.fallback}>
                <div className={styles.header}>
                    <Icon name="error" size="lg" />
                    <h2 className={styles.title}>{moduleName} failed to render</h2>
                </div>
                <p className={styles.message}>{errorMessage}</p>
                <div className={styles.actions}>
                    <Button variant="primary" onClick={this.handleRetry}>
                        Retry
                    </Button>
                </div>
            </section>
        );
    }
}
