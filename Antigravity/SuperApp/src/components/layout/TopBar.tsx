import { Link } from 'react-router-dom';
import { ThemeToggle } from '../ui/ThemeToggle';
import styles from './TopBar.module.less';

interface TopBarProps {
  title: string;
  icon: string;
  backTo?: string;
  backLabel?: string;
  wide?: boolean;
  isDark: boolean;
  onToggleTheme: () => void;
}

export function TopBar({
  title,
  icon,
  backTo,
  backLabel = 'Back to SuperApp Launcher',
  wide = false,
  isDark,
  onToggleTheme,
}: TopBarProps) {
  return (
    <header className={styles.header}>
      <div className={`${styles.inner} ${wide ? styles.maxWide : styles.maxLauncher}`}>
        <div className={styles.brandGroup}>
          {backTo && (
            <Link to={backTo} aria-label={backLabel} className={styles.backLink}>
              <span className="material-symbols-outlined" style={{ fontSize: 20 }} aria-hidden="true">
                arrow_back
              </span>
            </Link>
          )}
          <div className={styles.brandIcon}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }} aria-hidden="true">
              {icon}
            </span>
          </div>
          <span className={styles.title}>{title}</span>
        </div>

        <ThemeToggle isDark={isDark} onToggle={onToggleTheme} />
      </div>
    </header>
  );
}
