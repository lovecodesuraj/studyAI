import { LucideIcon } from 'lucide-react'

interface Props {
  title: string
  value: string | number
  subtitle?: string
  icon: LucideIcon
  color?: 'purple' | 'cyan' | 'green' | 'orange'
}

const colors = {
  purple: { bg: 'rgba(124,58,237,0.15)', border: 'rgba(124,58,237,0.3)', icon: '#a855f7' },
  cyan:   { bg: 'rgba(6,182,212,0.15)',  border: 'rgba(6,182,212,0.3)',  icon: '#06b6d4' },
  green:  { bg: 'rgba(34,197,94,0.15)',  border: 'rgba(34,197,94,0.3)',  icon: '#22c55e' },
  orange: { bg: 'rgba(249,115,22,0.15)', border: 'rgba(249,115,22,0.3)', icon: '#f97316' },
}

export default function StatCard({ title, value, subtitle, icon: Icon, color = 'purple' }: Props) {
  const c = colors[color]
  return (
    <div className="card flex items-start gap-4">
      <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
        style={{ background: c.bg, border: `1px solid ${c.border}` }}>
        <Icon size={18} style={{ color: c.icon }} />
      </div>
      <div className="min-w-0">
        <p className="text-slate-400 text-xs mb-0.5">{title}</p>
        <p className="text-2xl font-bold text-slate-100">{value}</p>
        {subtitle && <p className="text-slate-500 text-xs mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}
