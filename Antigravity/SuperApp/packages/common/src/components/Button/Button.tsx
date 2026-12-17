import type { ButtonHTMLAttributes } from 'react';
import styles from './Button.module.less';

export type ButtonVariant = 'primary' | 'secondary' | 'tertiary' | 'danger' | 'icon';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
}

export const Button = ({
    variant = 'secondary',
    type = 'button',
    className = '',
    children,
    ...props
}: ButtonProps) => {
    return (
        <button
            type={type}
            className={`${styles.button} ${styles[variant]} ${className}`.trim()}
            {...props}
        >
            {children}
        </button>
    );
};
