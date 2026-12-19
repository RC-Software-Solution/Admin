import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './app/App'
import { initSentry } from './services/sentry'

initSentry() // before the first render; does nothing without VITE_SENTRY_DSN

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
