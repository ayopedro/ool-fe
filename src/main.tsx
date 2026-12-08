import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App.tsx';

if (import.meta.env.VITE_TELEMETRY_ENABLED === 'true') {
  void import('./telemetry/browser')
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
    <App />
  </StrictMode>,
);
