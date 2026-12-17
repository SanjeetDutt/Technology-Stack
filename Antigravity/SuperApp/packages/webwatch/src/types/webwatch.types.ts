import type { IMonitorPayload, IMonitorRecord, MonitorStatus } from '@superapp/integration';

export type { IMonitorPayload, IMonitorRecord, MonitorStatus };

export type KpiFilter = 'all' | 'changed' | 'error';

export function getMonitorInitials(label: string): string {
    const words = label.trim().split(/\s+/).filter(Boolean);
    if (words.length >= 2) {
        const first = words[0]?.[0] ?? '';
        const second = words[1]?.[0] ?? '';
        return `${first}${second}`.toUpperCase();
    }
    return label.trim().slice(0, 2).toUpperCase();
}

export function isValidHttpUrl(value: string): boolean {
    try {
        const parsed = new URL(value);
        const hasProtocol = parsed.protocol === 'http:' || parsed.protocol === 'https:';
        const hasHost = parsed.hostname === 'localhost' || parsed.hostname.indexOf('.') > 0;
        return hasProtocol && hasHost;
    } catch {
        return false;
    }
}

export function formatCountdown(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins < 10 ? '0' : ''}${mins}:${secs < 10 ? '0' : ''}${secs}`;
}
