import type { IAuthProvider, IAuthSession } from '../contracts/IAuthProvider';

export class LocalAuthProvider implements IAuthProvider {
    private session: IAuthSession = {
        userId: 'local-owner',
        displayName: 'SuperApp Owner',
        authenticated: true,
    };

    public async getSession(): Promise<IAuthSession> {
        return this.session;
    }

    public async signOut(): Promise<void> {
        this.session = {
            ...this.session,
            authenticated: false,
        };
    }
}
