import { useMemo, useState } from 'react';
import { getMonitorInitials } from '../../types/webwatch.types';
import styles from './MonitorFavicon.module.less';

export interface MonitorFaviconProps {
    label: string;
    url: string;
}

function getFaviconUrl(url: string): string | null {
    try {
        return `${new URL(url).origin}/favicon.ico`;
    } catch {
        return null;
    }
}

export const MonitorFavicon = ({ label, url }: MonitorFaviconProps) => {
    const [failedUrl, setFailedUrl] = useState<string | null>(null);
    const faviconUrl = useMemo(() => getFaviconUrl(url), [url]);
    const showImage = faviconUrl !== null && failedUrl !== faviconUrl;

    return (
        <div className={styles.faviconBox}>
            {showImage ? (
                <img
                    src={faviconUrl}
                    alt=""
                    className={styles.image}
                    onError={() => setFailedUrl(faviconUrl)}
                />
            ) : (
                <span className={styles.initials}>{getMonitorInitials(label)}</span>
            )}
        </div>
    );
};
