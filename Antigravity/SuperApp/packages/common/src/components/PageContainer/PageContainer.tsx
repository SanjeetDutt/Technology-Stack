import type { ReactNode } from 'react';
import styles from './PageContainer.module.less';

export interface PageContainerProps {
    wide?: boolean;
    fabClearance?: boolean;
    className?: string;
    children: ReactNode;
}

export const PageContainer = ({
    wide = false,
    fabClearance = false,
    className = '',
    children,
}: PageContainerProps) => {
    return (
        <main
            className={`${styles.container} ${wide ? styles.wide : ''} ${
                fabClearance ? styles.fabClearance : ''
            } ${className}`.trim()}
        >
            {children}
        </main>
    );
};
