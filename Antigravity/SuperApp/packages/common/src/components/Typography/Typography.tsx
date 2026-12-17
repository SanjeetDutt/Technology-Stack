import type { ReactNode } from 'react';
import styles from './Typography.module.less';

export type TypographyVariant =
    | 'headlineLg'
    | 'titleLg'
    | 'titleMd'
    | 'bodyMd'
    | 'bodySm'
    | 'labelLg'
    | 'labelMd'
    | 'labelSm'
    | 'monoMd'
    | 'monoSm';

export interface TypographyProps {
    as?: 'h1' | 'h2' | 'h3' | 'p' | 'span' | 'code';
    variant?: TypographyVariant;
    tone?: 'primary' | 'secondary' | 'muted';
    className?: string;
    children: ReactNode;
}

export const Typography = ({
    as: Component = 'p',
    variant = 'bodyMd',
    tone = 'primary',
    className = '',
    children,
}: TypographyProps) => {
    return (
        <Component className={`${styles[variant]} ${styles[tone]} ${className}`.trim()}>
            {children}
        </Component>
    );
};
