import React from 'react';
import ReactDOM from 'react-dom/client';
import { AppQueryClientProvider } from '@/app/providers/QueryClientProvider';
import { App } from '@/app/App';
import '@/styles/globals.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppQueryClientProvider>
      <App />
    </AppQueryClientProvider>
  </React.StrictMode>
);
