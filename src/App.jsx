import { useEffect, useState } from 'react'
import LandingPage from './components/LandingPage.jsx'
import Dashboard from './components/Dashboard.jsx'

function getRouteFromHash() {
  return window.location.hash === '#/dashboard' ? 'dashboard' : 'landing'
}

export default function App() {
  const [route, setRoute] = useState(getRouteFromHash)

  useEffect(() => {
    const onHashChange = () => setRoute(getRouteFromHash())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const navigate = (target) => {
    const nextHash = target === 'dashboard' ? '#/dashboard' : '#/'
    if (window.location.hash !== nextHash) {
      window.location.hash = nextHash
    }
    setRoute(target)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  if (route === 'dashboard') {
    return <Dashboard onNavigateHome={() => navigate('landing')} />
  }

  return <LandingPage onOpenDashboard={() => navigate('dashboard')} />
}
