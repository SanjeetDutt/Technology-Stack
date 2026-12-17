import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Provider } from 'react-redux';
import { BrowserRouter } from 'react-router-dom';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/jetbrains-mono/400.css';
import '@fontsource/jetbrains-mono/500.css';
import '@superapp/common/styles/classes.less';
import { ErrorBoundary } from '@superapp/common';
import { AppShell } from './shell/components/AppShell';
import { store } from './store/store';

const rootElement = document.getElementById('root');
if (!rootElement) {
    throw new Error('Root element #root was not found in index.html');
}

createRoot(rootElement).render(
    <StrictMode>
        <ErrorBoundary moduleName="SuperApp">
            <Provider store={store}>
                <BrowserRouter>
                    <AppShell />
                </BrowserRouter>
            </Provider>
        </ErrorBoundary>
    </StrictMode>
);
