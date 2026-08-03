import { Moon, Sun, RotateCcw, Sparkles, Cpu } from 'lucide-react'
import { Card, SectionTitle, Badge, Icon } from '@/components/ui'
import { useStore } from '@/lib/store/useStore'
import { getProvider } from '@/lib/ai/provider'

const FUTURE_MODULES = [
  { icon: 'TrendingUp', name: 'Inversiones', desc: 'Acciones, bonos y rendimiento' },
  { icon: 'DollarSign', name: 'Dólar & Cripto', desc: 'Tenencias y cotización en vivo' },
  { icon: 'CreditCard', name: 'Tarjetas', desc: 'Resúmenes y vencimientos' },
  { icon: 'HandCoins', name: 'Préstamos', desc: 'Cuotas y seguimiento' },
  { icon: 'MessageSquare', name: 'IA conversacional', desc: 'Preguntá lo que quieras' },
  { icon: 'RefreshCw', name: 'Sincronización', desc: 'Entre todos tus dispositivos' },
]

export default function Settings() {
  const settings = useStore((s) => s.settings)
  const updateSettings = useStore((s) => s.updateSettings)
  const resetDemo = useStore((s) => s.resetDemo)
  const provider = getProvider()

  return (
    <div className="max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-ink-100">Ajustes</h1>
        <p className="mt-1 text-sm text-ink-400">Tu perfil, preferencias y hacia dónde crece FinanzIA.</p>
      </div>

      <Card>
        <SectionTitle>Perfil</SectionTitle>
        <div className="space-y-4">
          <div>
            <label className="label">Nombre</label>
            <input
              value={settings.userName}
              onChange={(e) => updateSettings({ userName: e.target.value })}
              className="input"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Moneda principal</label>
              <select
                value={settings.currency}
                onChange={(e) => updateSettings({ currency: e.target.value as 'ARS' | 'USD' })}
                className="input"
              >
                <option value="ARS" className="bg-ink-800">Peso argentino (ARS)</option>
                <option value="USD" className="bg-ink-800">Dólar (USD)</option>
              </select>
            </div>
            <div>
              <label className="label">Cotización del dólar</label>
              <input
                value={settings.usdRate}
                onChange={(e) => updateSettings({ usdRate: Number(e.target.value.replace(/\D/g, '')) || 0 })}
                inputMode="numeric"
                className="input"
              />
            </div>
          </div>
        </div>
      </Card>

      <Card>
        <SectionTitle>Apariencia</SectionTitle>
        <div className="flex gap-3">
          <button
            onClick={() => updateSettings({ theme: 'dark' })}
            className={`flex flex-1 items-center gap-3 rounded-xl border p-4 transition ${
              settings.theme === 'dark' ? 'border-accent/50 bg-accent/10' : 'border-white/[0.08] bg-white/[0.02]'
            }`}
          >
            <Moon className="h-5 w-5 text-accent-soft" />
            <div className="text-left">
              <p className="text-sm font-medium text-ink-100">Oscuro</p>
              <p className="text-xs text-ink-500">Recomendado</p>
            </div>
          </button>
          <button
            onClick={() => updateSettings({ theme: 'light' })}
            className={`flex flex-1 items-center gap-3 rounded-xl border p-4 transition ${
              settings.theme === 'light' ? 'border-accent/50 bg-accent/10' : 'border-white/[0.08] bg-white/[0.02]'
            }`}
          >
            <Sun className="h-5 w-5 text-caution" />
            <div className="text-left">
              <p className="text-sm font-medium text-ink-100">Claro</p>
              <p className="text-xs text-ink-500">Alternativo</p>
            </div>
          </button>
        </div>
      </Card>

      <Card>
        <SectionTitle action={<Badge tone="positive">Activo</Badge>}>Motor de IA</SectionTitle>
        <div className="flex items-center gap-3 rounded-xl bg-white/[0.02] p-3.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent-soft">
            <Cpu className="h-5 w-5" />
          </div>
          <div className="flex-1">
            <p className="text-sm font-medium text-ink-100">{provider.name}</p>
            <p className="text-xs text-ink-500">
              Clasificación y aprendizaje en tu dispositivo. {provider.supportsVision ? 'Visión activada.' : 'Visión lista para conectar.'}
            </p>
          </div>
        </div>
        <p className="mt-3 text-xs text-ink-400">
          La arquitectura ya está preparada para enchufar un motor de visión + LLM real sin cambiar la app.
        </p>
      </Card>

      <Card>
        <SectionTitle action={<Sparkles className="h-4 w-4 text-ink-500" />}>Próximos módulos</SectionTitle>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {FUTURE_MODULES.map((m) => (
            <div key={m.name} className="flex items-center gap-3 rounded-xl bg-white/[0.02] p-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/[0.04] text-ink-400">
                <Icon name={m.icon} className="h-[18px] w-[18px]" />
              </div>
              <div>
                <p className="text-sm font-medium text-ink-200">{m.name}</p>
                <p className="text-xs text-ink-500">{m.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle>Datos</SectionTitle>
        <p className="text-sm text-ink-400">
          Tus datos se guardan localmente en este dispositivo. Podés reiniciar la demo con datos de ejemplo.
        </p>
        <button
          onClick={() => {
            if (confirm('¿Reiniciar con los datos de ejemplo? Se perderán tus cambios.')) resetDemo()
          }}
          className="btn-ghost mt-4 text-attention"
        >
          <RotateCcw className="h-4 w-4" />
          Reiniciar demo
        </button>
      </Card>

      <p className="pb-6 text-center text-xs text-ink-600">FinanzIA · v0.1 · Hecho con foco en tu tranquilidad financiera</p>
    </div>
  )
}
