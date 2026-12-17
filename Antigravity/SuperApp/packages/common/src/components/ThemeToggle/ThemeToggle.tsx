import { Icon } from '../Icon';
import styles from './ThemeToggle.module.less';

export interface ThemeToggleProps {
    isDark: boolean;
    onToggle: () => void;
}

export const ThemeToggle = ({ isDark, onToggle }: ThemeToggleProps) => {
    return (
        <button
            type="button"
            role="switch"
            aria-checked={isDark}
            aria-label="Toggle dark theme"
            onClick={onToggle}
            className={styles.switchButton}
        >
            <span className={`${styles.track} ${isDark ? styles.trackDark : ''}`.trim()}>
                <span className={`${styles.thumb} ${isDark ? styles.thumbDark : ''}`.trim()}>
                    <Icon name={isDark ? 'dark_mode' : 'light_mode'} size="xs" />
                </span>
            </span>
        </button>
    );
};
