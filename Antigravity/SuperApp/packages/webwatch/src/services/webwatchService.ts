import {
    LocalStorageAdapter,
    LocalWebWatchService,
    type IWebWatchService,
} from '@superapp/integration';

export const webWatchService: IWebWatchService = new LocalWebWatchService(
    new LocalStorageAdapter()
);
