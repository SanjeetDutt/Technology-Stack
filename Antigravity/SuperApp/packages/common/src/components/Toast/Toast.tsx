import { Icon } from '../Icon';
import styles from './Toast.module.less';

export interface ToastProps {
    message: string;
    icon?: string;
    position?: 'bottom-right' | 'bottom-left';
}

export const Toast = ({ message, icon = 'info', position = 'bottom-right' }: ToastProps) => {
    return (
        <div
            role="status"
            aria-live="polite"
            className={`${styles.toast} ${
                position === 'bottom-left' ? styles.bottomLeft : styles.bottomRight
            }`}
        >
            <Icon name={icon} size="md" className={styles.icon} />
            <span className={styles.message}>{message}</span>
        </div>
    );
};
