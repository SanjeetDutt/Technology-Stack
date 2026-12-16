export type MonitorStatus = 'changed' | 'no_changes' | 'error';

export type CronInterval = '5m' | '15m' | '1h' | '6h';

export type KpiFilter = 'all' | 'changed' | 'error';

export interface Monitor {
  id: string;
  label: string;
  url: string;
  status: MonitorStatus;
  lastChecked: string;
  paused: boolean;
  cron: CronInterval;
}

export function getMonitorInitials(label: string): string {
  const words = label.trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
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
