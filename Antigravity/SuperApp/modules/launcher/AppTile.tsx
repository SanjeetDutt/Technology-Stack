import type { MouseEvent } from 'react';
import { Link } from 'react-router-dom';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Badge } from '@/components/ui/Badge';
import type { LauncherAppItem } from './useLauncherLayout';
import styles from './AppTile.module.less';

interface AppTileProps {
  app: LauncherAppItem;
  editMode: boolean;
  onTogglePin: (appId: string) => void;
}

export function AppTile({ app, editMode, onTogglePin }: AppTileProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: app.id,
    disabled: !editMode,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const handleTileClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (editMode) {
      event.preventDefault();
    }
  };

  return (
    <Link
      ref={setNodeRef}
      to={app.route}
      onClick={handleTileClick}
      style={style}
      data-app-id={app.id}
      className={`${styles.tile} ${editMode ? styles.tileEditMode : ''} ${
        isDragging ? styles.tileDragging : ''
      }`.trim()}
      {...(editMode ? { ...attributes, ...listeners } : {})}
    >
      <div className={styles.squircleWrap}>
        <div className={styles.squircle}>
          <span className={`material-symbols-outlined ${styles.appIcon}`} aria-hidden="true">
            {app.icon}
          </span>
        </div>

        {app.badge > 0 && (
          <Badge
            variant="numeric"
            ariaLabel={`${app.badge} updates in ${app.title}`}
            className={styles.badgePosition}
          >
            {app.badge}
          </Badge>
        )}

        <button
          type="button"
          aria-label={`${app.pinned ? 'Unpin' : 'Pin'} ${app.title}`}
          onClick={(event) => {
            event.preventDefault();
            event.stopPropagation();
            onTogglePin(app.id);
          }}
          className={`${styles.pinButton} ${app.pinned ? styles.pinButtonPinned : ''} ${
            editMode ? styles.pinButtonVisible : ''
          }`.trim()}
        >
          <span className={`material-symbols-outlined ${styles.pinIcon}`} aria-hidden="true">
            {app.pinned ? 'keep_off' : 'keep'}
          </span>
        </button>
      </div>

      <span className={styles.label}>{app.title}</span>
    </Link>
  );
}
