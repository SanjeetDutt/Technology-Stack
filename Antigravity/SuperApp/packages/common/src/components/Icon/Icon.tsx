import styles from './Icon.module.less';

export type IconSize = 'xs' | 'pin' | 'sm' | 'md' | 'lg' | 'tile';

export interface IconProps {
    name: string;
    size?: IconSize;
    className?: string;
}

export const Icon = ({ name, size = 'lg', className = '' }: IconProps) => {
    return (
        <span
            className={`material-symbols-outlined ${styles.icon} ${styles[size]} ${className}`.trim()}
            aria-hidden="true"
        >
            {name}
        </span>
    );
};
