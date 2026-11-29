import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { apiUrl } from './auth/api'
import { startBrowserTelemetry } from './telemetry/browser'

if (import.meta.env.VITE_TELEMETRY_ENABLED === 'true') {
  try {
    startBrowserTelemetry(apiUrl('telemetry/browser'))
  } catch {
    console.warn('Browser telemetry is enabled but the API address is not configured correctly.')
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
