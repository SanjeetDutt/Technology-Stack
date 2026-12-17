import type { ReactNode } from 'react';
import styles from './Card.module.less';

export interface CardProps {
    variant?: 'surface' | 'subtle';
    className?: string;
    children: ReactNode;
}

export const Card = ({ variant = 'surface', className = '', children }: CardProps) => {
    return (
        <div
            className={`${styles.card} ${variant === 'subtle' ? styles.subtle : ''} ${className}`.trim()}
        >
            {children}
        </div>
    );
};
