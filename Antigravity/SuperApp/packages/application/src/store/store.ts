import { configureStore } from '@reduxjs/toolkit';
import { launcherReducer } from '@superapp/dashboard';
import { webWatchReducer } from '@superapp/webwatch';
import { shellReducer } from '../shell/store/shell.slice';

export function createAppStore() {
    return configureStore({
        reducer: {
            shell: shellReducer,
            launcher: launcherReducer,
            webwatch: webWatchReducer,
        },
    });
}

export const store = createAppStore();

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
