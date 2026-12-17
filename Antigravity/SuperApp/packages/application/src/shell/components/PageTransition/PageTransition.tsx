import type { ReactNode } from 'react';
import styles from './PageTransition.module.less';

export interface PageTransitionProps {
    routeKey: string;
    direction: 'forward' | 'back';
    children: ReactNode;
}

export const PageTransition = ({ routeKey, direction, children }: PageTransitionProps) => {
    return (
        <div
            key={routeKey}
            className={`${styles.viewport} ${
                direction === 'back' ? styles.slideToLeft : styles.slideInRight
            }`}
        >
            {children}
        </div>
    );
};
