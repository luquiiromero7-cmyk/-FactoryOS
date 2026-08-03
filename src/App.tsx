import { Routes, Route } from 'react-router-dom'
import { useEffect } from 'react'
import { Shell } from './components/layout/Shell'
import { useStore } from './lib/store/useStore'
import Dashboard from './pages/Dashboard'
import Movements from './pages/Movements'
import Goals from './pages/Goals'
import People from './pages/People'
import Assistant from './pages/Assistant'
import Reports from './pages/Reports'
import SettingsPage from './pages/Settings'

export default function App() {
  const theme = useStore((s) => s.settings.theme)

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme !== 'light')
  }, [theme])

  return (
    <Shell>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/movimientos" element={<Movements />} />
        <Route path="/objetivos" element={<Goals />} />
        <Route path="/personas" element={<People />} />
        <Route path="/asistente" element={<Assistant />} />
        <Route path="/informes" element={<Reports />} />
        <Route path="/ajustes" element={<SettingsPage />} />
      </Routes>
    </Shell>
  )
}
