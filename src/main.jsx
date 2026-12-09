import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import DownloadPage from './components/DownloadPage.jsx'
import Stats from './components/Stats.jsx'
import { resolvePageRoute } from './route.js'
import './index.css'

function currentRoute() {
  return resolvePageRoute(window.location.pathname, window.location.hash)
}

function Root() {
  const [route, setRoute] = useState(currentRoute)

  useEffect(() => {
    const syncRoute = () => setRoute(currentRoute())
    window.addEventListener('popstate', syncRoute)
    window.addEventListener('hashchange', syncRoute)
    return () => {
      window.removeEventListener('popstate', syncRoute)
      window.removeEventListener('hashchange', syncRoute)
    }
  }, [])

  if (route === 'download') return <DownloadPage />
  if (route === 'stats') return <Stats />
  return <App />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
