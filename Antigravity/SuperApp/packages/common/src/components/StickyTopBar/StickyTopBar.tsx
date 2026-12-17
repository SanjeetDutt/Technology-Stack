import { Icon } from '../Icon';
import { ThemeToggle } from '../ThemeToggle';
import styles from './StickyTopBar.module.less';

export interface StickyTopBarProps {
    title: string;
    icon: string;
    backLabel?: string;
    onBack?: () => void;
    wide?: boolean;
    isDark: boolean;
    onToggleTheme: () => void;
}

export const StickyTopBar = ({
    title,
    icon,
    backLabel = 'Back to SuperApp Launcher',
    onBack,
    wide = false,
    isDark,
    onToggleTheme,
}: StickyTopBarProps) => {
    return (
        <header className={styles.header}>
            <div className={`${styles.inner} ${wide ? styles.maxWide : styles.maxLauncher}`}>
                <div className={styles.brandGroup}>
                    {onBack && (
                        <button
                            type="button"
                            aria-label={backLabel}
                            onClick={onBack}
                            className={styles.backButton}
                        >
                            <Icon name="arrow_back" size="lg" />
                        </button>
                    )}
                    <div className={styles.brandIcon}>
                        <Icon name={icon} size="md" />
                    </div>
                    <span className={styles.title}>{title}</span>
                </div>

                <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
            </div>
        </header>
    );
};
