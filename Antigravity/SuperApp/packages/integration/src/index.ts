export type { IApiGateway, IApiRequestOptions, IApiResponse } from './contracts/IApiGateway';
export type { IAuthProvider, IAuthSession } from './contracts/IAuthProvider';
export type { IStorageAdapter } from './contracts/IStorageAdapter';
export type {
    IMonitorPayload,
    IMonitorRecord,
    IWebWatchService,
    MonitorStatus,
} from './contracts/IWebWatchService';

export { HttpApiGateway } from './adapters/HttpApiGateway';
export { LocalAuthProvider } from './adapters/LocalAuthProvider';
export { LocalStorageAdapter } from './adapters/LocalStorageAdapter';
export { LocalWebWatchService, SEEDED_MONITORS } from './adapters/LocalWebWatchService';
