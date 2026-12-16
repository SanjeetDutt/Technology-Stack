import styles from './ThemeToggle.module.less';

interface ThemeToggleProps {
  isDark: boolean;
  onToggle: () => void;
}

export function ThemeToggle({ isDark, onToggle }: ThemeToggleProps) {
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
          <span className={`material-symbols-outlined ${styles.icon}`} aria-hidden="true">
            {isDark ? 'dark_mode' : 'light_mode'}
          </span>
        </span>
      </span>
    </button>
  );
}
