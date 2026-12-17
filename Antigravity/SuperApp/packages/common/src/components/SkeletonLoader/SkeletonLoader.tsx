import styles from './SkeletonLoader.module.less';

export interface SkeletonLoaderProps {
    variant?: 'launcher' | 'webwatch' | 'card';
    label?: string;
}

export const SkeletonLoader = ({
    variant = 'card',
    label = 'Loading content...',
}: SkeletonLoaderProps) => {
    const isWide = variant === 'webwatch';

    return (
        <div
            role="status"
            aria-label={label}
            aria-busy="true"
            className={`${styles.skeleton} ${isWide ? styles.wideWidth : styles.launcherWidth}`}
        >
            <div className={`${styles.block} ${styles.titleLine}`} />
            <div className={`${styles.block} ${styles.subLine}`} />

            {variant === 'launcher' ? (
                <div className={styles.tileGrid}>
                    <div className={`${styles.block} ${styles.tileSkeleton}`} />
                    <div className={`${styles.block} ${styles.tileSkeleton}`} />
                    <div className={`${styles.block} ${styles.tileSkeleton}`} />
                    <div className={`${styles.block} ${styles.tileSkeleton}`} />
                </div>
            ) : (
                <div className={styles.rowList}>
                    <div className={`${styles.block} ${styles.cardSkeleton}`} />
                    <div className={`${styles.block} ${styles.cardSkeleton}`} />
                    <div className={`${styles.block} ${styles.cardSkeleton}`} />
                </div>
            )}
        </div>
    );
};
