import type { IStorageAdapter } from '../contracts/IStorageAdapter';
import type {
    IMonitorPayload,
    IMonitorRecord,
    IWebWatchService,
} from '../contracts/IWebWatchService';

const MONITORS_STORAGE_KEY = 'superapp_webwatch_monitors_v1';

export const SEEDED_MONITORS: readonly IMonitorRecord[] = [
    {
        id: 'm1',
        label: 'Linear Changelog',
        url: 'https://linear.app/changelog',
        status: 'changed',
        lastChecked: '4m ago',
        paused: false,
    },
    {
        id: 'm2',
        label: 'Stripe API Upgrades',
        url: 'https://stripe.com/docs/upgrades',
        status: 'changed',
        lastChecked: '12m ago',
        paused: false,
    },
    {
        id: 'm3',
        label: 'Raycast Releases',
        url: 'https://www.raycast.com/changelog',
        status: 'changed',
        lastChecked: '19m ago',
        paused: false,
    },
    {
        id: 'm4',
        label: 'Vercel Status',
        url: 'https://www.vercel-status.com',
        status: 'no_changes',
        lastChecked: '2m ago',
        paused: false,
    },
    {
        id: 'm5',
        label: 'Tailwind CSS Blog',
        url: 'https://tailwindcss.com/blog',
        status: 'no_changes',
        lastChecked: '38m ago',
        paused: false,
    },
    {
        id: 'm6',
        label: 'Cloudflare Pricing',
        url: 'https://www.cloudflare.com/plans',
        status: 'no_changes',
        lastChecked: '2d ago',
        paused: true,
    },
    {
        id: 'm7',
        label: 'OpenAI Status API',
        url: 'https://status.openai.com/api/v2',
        status: 'error',
        lastChecked: '1m ago',
        paused: false,
    },
];

export class LocalWebWatchService implements IWebWatchService {
    private readonly storage: IStorageAdapter;

    public constructor(storage: IStorageAdapter) {
        this.storage = storage;
    }

    private readAll(): IMonitorRecord[] {
        const stored = this.storage.getItem<IMonitorRecord[]>(MONITORS_STORAGE_KEY);
        if (Array.isArray(stored) && stored.length > 0) {
            return stored;
        }
        return SEEDED_MONITORS.map((item) => ({ ...item }));
    }

    private writeAll(monitors: IMonitorRecord[]): void {
        this.storage.setItem(MONITORS_STORAGE_KEY, monitors);
    }

    public async fetchMonitors(): Promise<IMonitorRecord[]> {
        return this.readAll();
    }

    public async createMonitor(payload: IMonitorPayload): Promise<IMonitorRecord> {
        const current = this.readAll();
        const created: IMonitorRecord = {
            id: `m${Date.now()}`,
            label: payload.label.trim(),
            url: payload.url.trim(),
            status: 'no_changes',
            lastChecked: 'Just now',
            paused: false,
        };
        this.writeAll([created, ...current]);
        return created;
    }

    public async updateMonitor(id: string, payload: IMonitorPayload): Promise<IMonitorRecord> {
        const current = this.readAll();
        let updatedRecord: IMonitorRecord | null = null;
        const next = current.map((item) => {
            if (item.id !== id) return item;
            updatedRecord = {
                ...item,
                label: payload.label.trim(),
                url: payload.url.trim(),
            };
            return updatedRecord;
        });
        if (!updatedRecord) {
            throw new Error(`Monitor ${id} not found`);
        }
        this.writeAll(next);
        return updatedRecord;
    }

    public async deleteMonitor(id: string): Promise<void> {
        const current = this.readAll();
        this.writeAll(current.filter((item) => item.id !== id));
    }

    public async markMonitorSeen(id: string): Promise<IMonitorRecord> {
        return this.mutateMonitor(id, (item) => ({ ...item, status: 'no_changes' }));
    }

    public async resetMonitor(id: string): Promise<IMonitorRecord> {
        return this.mutateMonitor(id, (item) => ({
            ...item,
            status: 'no_changes',
            lastChecked: 'Just now',
        }));
    }

    public async toggleMonitorPause(id: string): Promise<IMonitorRecord> {
        return this.mutateMonitor(id, (item) => ({ ...item, paused: !item.paused }));
    }

    public async triggerCronCheck(): Promise<IMonitorRecord[]> {
        const current = this.readAll();
        const next = current.map((item) =>
            item.paused ? item : { ...item, lastChecked: 'Just now' }
        );
        this.writeAll(next);
        return next;
    }

    private mutateMonitor(
        id: string,
        updater: (record: IMonitorRecord) => IMonitorRecord
    ): IMonitorRecord {
        const current = this.readAll();
        let mutated: IMonitorRecord | null = null;
        const next = current.map((item) => {
            if (item.id !== id) return item;
            mutated = updater(item);
            return mutated;
        });
        if (!mutated) {
            throw new Error(`Monitor ${id} not found`);
        }
        this.writeAll(next);
        return mutated;
    }
}
