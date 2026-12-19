import React from 'react';
import ReactDOM from 'react-dom/client';
import { AppQueryClientProvider } from '@/app/providers/QueryClientProvider';
import { ToastProvider } from '@/shared/components/ui/toast';
import { ErrorBoundary } from '@/shared/components/ui/error-boundary';
import { App } from '@/app/App';
import '@/styles/globals.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppQueryClientProvider>
      <ToastProvider>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </ToastProvider>
    </AppQueryClientProvider>
  </React.StrictMode>
);
