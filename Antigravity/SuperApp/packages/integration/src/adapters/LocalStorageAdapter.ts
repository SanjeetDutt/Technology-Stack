import type { IStorageAdapter } from '../contracts/IStorageAdapter';

export class LocalStorageAdapter implements IStorageAdapter {
    public getItem<TValue>(key: string): TValue | null {
        try {
            if (typeof window === 'undefined' || !window.localStorage) {
                return null;
            }
            const raw = window.localStorage.getItem(key);
            if (raw === null) return null;
            return JSON.parse(raw) as TValue;
        } catch {
            return null;
        }
    }

    public setItem<TValue>(key: string, value: TValue): void {
        try {
            if (typeof window === 'undefined' || !window.localStorage) {
                return;
            }
            window.localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // Ignore quota or storage restriction errors.
        }
    }

    public removeItem(key: string): void {
        try {
            if (typeof window === 'undefined' || !window.localStorage) {
                return;
            }
            window.localStorage.removeItem(key);
        } catch {
            // Ignore storage restriction errors.
        }
    }
}
