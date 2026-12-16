import { motion } from 'framer-motion'
import type { ReactNode } from 'react'
import * as Icons from 'lucide-react'
import type { ConfidenceLevel } from '@/lib/domain/types'

/** Resolve a lucide icon name to a component, with a safe fallback. */
export function Icon({
  name,
  className,
  strokeWidth = 1.8,
}: {
  name: string
  className?: string
  strokeWidth?: number
}) {
  const Cmp = (Icons as unknown as Record<string, Icons.LucideIcon>)[name] ?? Icons.Circle
  return <Cmp className={className} strokeWidth={strokeWidth} />
}

export function Card({
  children,
  className = '',
  delay = 0,
  interactive = false,
  onClick,
}: {
  children: ReactNode
  className?: string
  delay?: number
  interactive?: boolean
  onClick?: () => void
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, delay, ease: [0.16, 1, 0.3, 1] }}
      onClick={onClick}
      className={`card p-5 ${interactive ? 'cursor-pointer transition-transform hover:-translate-y-0.5' : ''} ${className}`}
    >
      {children}
    </motion.div>
  )
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h2 className="text-sm font-semibold tracking-tight text-ink-300">{children}</h2>
      {action}
    </div>
  )
}

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode
  tone?: 'neutral' | 'positive' | 'caution' | 'attention' | 'accent'
}) {
  const tones: Record<string, string> = {
    neutral: 'bg-white/[0.06] text-ink-300',
    positive: 'bg-positive/15 text-positive',
    caution: 'bg-caution/15 text-caution',
    attention: 'bg-attention/15 text-attention',
    accent: 'bg-accent/15 text-accent-soft',
  }
  return <span className={`chip ${tones[tone]}`}>{children}</span>
}

export function ConfidenceDot({ level }: { level: ConfidenceLevel }) {
  const map: Record<ConfidenceLevel, { color: string; label: string }> = {
    high: { color: 'bg-positive', label: 'Muy seguro' },
    medium: { color: 'bg-caution', label: 'A confirmar' },
    low: { color: 'bg-attention', label: 'Necesita categoría' },
  }
  const { color, label } = map[level]
  return (
    <span className="inline-flex items-center gap-1.5 text-xs text-ink-400" title={label}>
      <span className={`h-2 w-2 rounded-full ${color}`} />
      {label}
    </span>
  )
}

export function IconBubble({
  name,
  color,
  size = 40,
}: {
  name: string
  color?: string
  size?: number
}) {
  return (
    <div
      className="flex items-center justify-center rounded-xl"
      style={{
        width: size,
        height: size,
        background: color ? `${color}22` : 'rgba(255,255,255,0.05)',
        color: color ?? '#b4b4c0',
      }}
    >
      <Icon name={name} className="h-[45%] w-[45%]" strokeWidth={1.9} />
    </div>
  )
}

export function EmptyState({
  icon = 'Inbox',
  title,
  hint,
  action,
}: {
  icon?: string
  title: string
  hint?: string
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col items-center justify-center py-14 text-center">
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/[0.04]">
        <Icon name={icon} className="h-6 w-6 text-ink-400" />
      </div>
      <p className="text-sm font-medium text-ink-200">{title}</p>
      {hint && <p className="mt-1 max-w-xs text-xs text-ink-400">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

/** A circular progress ring — used for goals. */
export function ProgressRing({
  progress,
  size = 96,
  stroke = 8,
  color = '#7c8cf8',
  children,
}: {
  progress: number
  size?: number
  stroke?: number
  color?: string
  children?: ReactNode
}) {
  const r = (size - stroke) / 2
  const c = 2 * Math.PI * r
  const clamped = Math.max(0, Math.min(1, progress))
  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.07)" strokeWidth={stroke} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c - c * clamped }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">{children}</div>
    </div>
  )
}
