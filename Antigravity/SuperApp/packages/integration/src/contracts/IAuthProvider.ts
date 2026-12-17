export interface IAuthSession {
    userId: string;
    displayName: string;
    authenticated: boolean;
}

export interface IAuthProvider {
    getSession(): Promise<IAuthSession>;
    signOut(): Promise<void>;
}
