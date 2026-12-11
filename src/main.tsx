import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';
import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from './common/lib/queryClient';

if (import.meta.env.VITE_TELEMETRY_ENABLED === 'true') {
  void import('./common/telemetry/browser')
    .then(({ startBrowserTelemetry }) =>
      startBrowserTelemetry(
        import.meta.env.VITE_FARO_RECEIVER_URL,
        import.meta.env.VITE_FARO_ENVIRONMENT,
      ),
    )
    .catch(() => {
      console.warn('Browser telemetry could not be initialized.');
    });
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <App />
    </QueryClientProvider>
  </StrictMode>,
);
