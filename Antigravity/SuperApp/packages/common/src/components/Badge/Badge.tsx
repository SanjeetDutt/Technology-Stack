import type { ReactNode } from 'react';
import styles from './Badge.module.less';

export type BadgeVariant = 'success' | 'warning' | 'error' | 'status' | 'numeric' | 'dot';

export interface BadgeProps {
    variant: BadgeVariant;
    children?: ReactNode;
    showDot?: boolean;
    ariaLabel?: string;
    className?: string;
}

export const Badge = ({
    variant,
    children,
    showDot = true,
    ariaLabel,
    className = '',
}: BadgeProps) => {
    if (variant === 'dot') {
        return (
            <span
                role="status"
                aria-label={ariaLabel ?? 'New activity'}
                className={`${styles.activityDot} ${className}`.trim()}
            />
        );
    }

    if (variant === 'numeric') {
        return (
            <span
                role="status"
                aria-label={ariaLabel}
                className={`${styles.numeric} ${className}`.trim()}
            >
                {children}
            </span>
        );
    }

    return (
        <span
            role="status"
            aria-label={ariaLabel}
            className={`${styles.badge} ${styles[variant]} ${className}`.trim()}
        >
            {showDot && <span className={styles.dot} aria-hidden="true" />}
            <span>{children}</span>
        </span>
    );
};
