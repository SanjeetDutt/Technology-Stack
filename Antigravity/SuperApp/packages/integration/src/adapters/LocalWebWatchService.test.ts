import type { IStorageAdapter } from '../contracts/IStorageAdapter';
import { LocalWebWatchService } from './LocalWebWatchService';

class MemoryStorageAdapter implements IStorageAdapter {
    private readonly store = new Map<string, unknown>();

    public getItem<TValue>(key: string): TValue | null {
        return (this.store.get(key) as TValue | undefined) ?? null;
    }

    public setItem<TValue>(key: string, value: TValue): void {
        this.store.set(key, value);
    }

    public removeItem(key: string): void {
        this.store.delete(key);
    }
}

describe('LocalWebWatchService', () => {
    it('supports CRUD, seen/reset/pause mutations, and cron refresh', async () => {
        const service = new LocalWebWatchService(new MemoryStorageAdapter());

        const initial = await service.fetchMonitors();
        expect(initial).toHaveLength(7);

        const created = await service.createMonitor({
            label: 'Figma Releases',
            url: 'https://www.figma.com/release-notes',
        });
        expect(created.status).toBe('no_changes');
        expect((await service.fetchMonitors()).length).toBe(8);

        const updated = await service.updateMonitor(created.id, {
            label: 'Figma Changelog',
            url: 'https://www.figma.com/release-notes',
        });
        expect(updated.label).toBe('Figma Changelog');

        const seen = await service.markMonitorSeen('m1');
        expect(seen.status).toBe('no_changes');

        const reset = await service.resetMonitor('m7');
        expect(reset.status).toBe('no_changes');
        expect(reset.lastChecked).toBe('Just now');

        const paused = await service.toggleMonitorPause('m1');
        expect(paused.paused).toBe(true);

        const afterCron = await service.triggerCronCheck();
        const active = afterCron.find((m) => m.id === 'm2');
        expect(active?.lastChecked).toBe('Just now');

        await service.deleteMonitor(created.id);
        expect((await service.fetchMonitors()).length).toBe(7);
    });
});
