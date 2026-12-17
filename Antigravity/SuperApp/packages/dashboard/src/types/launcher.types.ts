export interface MicroAppRecord {
    id: string;
    title: string;
    icon: string;
    active: boolean;
    pinned: boolean;
    route: string;
}

export interface LauncherLayoutEntry {
    id: string;
    pinned: boolean;
}
