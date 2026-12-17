import { registerSW } from 'virtual:pwa-register';

export interface SwCallbacks {
    onNeedRefresh: () => void;
    onOfflineReady?: () => void;
}

export function initServiceWorker(callbacks: SwCallbacks): () => Promise<void> {
    if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
        return async () => {};
    }

    const updateSW = registerSW({
        onNeedRefresh() {
            callbacks.onNeedRefresh();
        },
        onOfflineReady() {
            callbacks.onOfflineReady?.();
        },
    });

    return () => updateSW(true);
}
