export type MonitorStatus = 'changed' | 'no_changes' | 'error';

export interface IMonitorRecord {
    id: string;
    label: string;
    url: string;
    status: MonitorStatus;
    lastChecked: string;
    paused: boolean;
}

export interface IMonitorPayload {
    label: string;
    url: string;
}

export interface IWebWatchService {
    fetchMonitors(): Promise<IMonitorRecord[]>;
    createMonitor(payload: IMonitorPayload): Promise<IMonitorRecord>;
    updateMonitor(id: string, payload: IMonitorPayload): Promise<IMonitorRecord>;
    deleteMonitor(id: string): Promise<void>;
    markMonitorSeen(id: string): Promise<IMonitorRecord>;
    resetMonitor(id: string): Promise<IMonitorRecord>;
    toggleMonitorPause(id: string): Promise<IMonitorRecord>;
    triggerCronCheck(): Promise<IMonitorRecord[]>;
}
