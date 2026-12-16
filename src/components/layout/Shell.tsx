import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import {
  LayoutDashboard,
  ArrowLeftRight,
  Target,
  Users,
  Sparkles,
  PieChart,
  Settings as SettingsIcon,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
}

const NAV: NavItem[] = [
  { to: '/', label: 'Inicio', icon: LayoutDashboard },
  { to: '/movimientos', label: 'Movimientos', icon: ArrowLeftRight },
  { to: '/objetivos', label: 'Objetivos', icon: Target },
  { to: '/personas', label: 'Personas', icon: Users },
  { to: '/asistente', label: 'Asistente', icon: Sparkles },
  { to: '/informes', label: 'Informes', icon: PieChart },
]

const FUTURE = ['Inversiones', 'Dólar', 'Tarjetas', 'Préstamos']

function Brand() {
  return (
    <div className="flex items-center gap-2.5 px-2">
      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-accent-dim shadow-[0_4px_16px_rgba(124,140,248,0.35)]">
        <span className="text-[15px] font-bold tracking-tight text-white">F</span>
      </div>
      <div className="leading-tight">
        <p className="text-sm font-semibold tracking-tight text-ink-100">FinanzIA</p>
        <p className="text-[10px] font-medium uppercase tracking-widest text-ink-500">Financial OS</p>
      </div>
    </div>
  )
}

export function Shell({ children }: { children: ReactNode }) {
  const location = useLocation()

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-[1440px]">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-white/[0.05] px-4 py-6 lg:flex">
        <Brand />
        <nav className="mt-8 flex flex-col gap-1">
          {NAV.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'}>
              {({ isActive }) => (
                <div className="relative">
                  {isActive && (
                    <motion.div
                      layoutId="nav-active"
                      className="absolute inset-0 rounded-xl bg-white/[0.06]"
                      transition={{ type: 'spring', stiffness: 400, damping: 32 }}
                    />
                  )}
                  <div
                    className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                      isActive ? 'text-ink-100' : 'text-ink-400 hover:text-ink-200'
                    }`}
                  >
                    <item.icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
                    <span className="font-medium">{item.label}</span>
                  </div>
                </div>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-8 px-3">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-widest text-ink-600">Próximamente</p>
          <div className="flex flex-col gap-1.5">
            {FUTURE.map((f) => (
              <span key={f} className="text-xs text-ink-600">{f}</span>
            ))}
          </div>
        </div>

        <div className="mt-auto">
          <NavLink
            to="/ajustes"
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-colors ${
                isActive ? 'text-ink-100' : 'text-ink-400 hover:text-ink-200'
              }`
            }
          >
            <SettingsIcon className="h-[18px] w-[18px]" strokeWidth={1.9} />
            <span className="font-medium">Ajustes</span>
          </NavLink>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 px-4 pb-28 pt-5 sm:px-6 lg:px-10 lg:pb-10 lg:pt-8">
        <div key={location.pathname} className="animate-fade-up">{children}</div>
      </main>

      {/* Mobile bottom nav */}
      <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-white/[0.06] bg-ink-900/85 px-2 py-2 backdrop-blur-xl lg:hidden">
        <div className="mx-auto flex max-w-md items-center justify-around">
          {NAV.slice(0, 5).map((item) => (
            <NavLink key={item.to} to={item.to} end={item.to === '/'}>
              {({ isActive }) => (
                <div className="flex flex-col items-center gap-1 px-2 py-1">
                  <item.icon
                    className={`h-[22px] w-[22px] transition-colors ${isActive ? 'text-accent-soft' : 'text-ink-500'}`}
                    strokeWidth={isActive ? 2.1 : 1.8}
                  />
                  <span className={`text-[10px] font-medium ${isActive ? 'text-ink-200' : 'text-ink-500'}`}>
                    {item.label}
                  </span>
                </div>
              )}
            </NavLink>
          ))}
        </div>
      </nav>
    </div>
  )
}
