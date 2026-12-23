import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App'
import { getProgress } from './lib/progress'

if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  // Без service worker приложение работает, просто не открывается офлайн.
  navigator.serviceWorker.register('/sw.js').catch(() => undefined)
}

// Просим браузер не удалять прогресс, когда на устройстве мало места.
if (Object.keys(getProgress().words).length > 0) {
  navigator.storage?.persist?.().catch(() => undefined)
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
