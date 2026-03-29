'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  LayoutDashboard, BookOpen, Trophy, Brain, Calendar, MessageSquare, Zap,
} from 'lucide-react'
import { useStudent } from '@/context/StudentContext'
import StudentSelector from './StudentSelector'

const navItems = [
  { href: '/dashboard', label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/sessions',  label: 'Study Sessions', icon: BookOpen },
  { href: '/scores',    label: 'Test Scores',    icon: Trophy },
  { href: '/insights',  label: 'AI Insights',    icon: Brain },
  { href: '/schedule',  label: 'AI Schedule',    icon: Calendar },
  { href: '/chat',      label: 'AI Coach',       icon: MessageSquare },
]

export default function Sidebar() {
  const pathname = usePathname()
  const { student } = useStudent()

  return (
    <aside
      className="fixed left-0 top-0 h-full w-64 flex flex-col z-50 glass"
      style={{ borderRight: '1px solid #1a1a3a', background: 'rgba(5,5,16,0.95)' }}
    >
      {/* Logo */}
      <div className="p-5 border-b" style={{ borderColor: '#1a1a3a' }}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#7c3aed,#06b6d4)' }}>
            <Zap size={16} className="text-white" />
          </div>
          <div>
            <p className="font-bold text-sm gradient-text">StudyAI</p>
            <p className="text-xs text-slate-500">Productivity Tracker</p>
          </div>
        </div>
      </div>

      {/* Student Selector */}
      <div className="p-3 border-b" style={{ borderColor: '#1a1a3a' }}>
        <StudentSelector />
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-3 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || pathname.startsWith(href + '/')
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                active
                  ? 'bg-purple-700/30 text-purple-300 border border-purple-700/40'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <Icon size={16} className={active ? 'text-purple-400' : ''} />
              {label}
              {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-purple-400" />}
            </Link>
          )
        })}
      </nav>

      {/* Student badge */}
      {student && (
        <div className="p-3 border-t" style={{ borderColor: '#1a1a3a' }}>
          <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg" style={{ background: '#0d0d1f' }}>
            <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#06b6d4)' }}>
              {student.name.charAt(0).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-medium text-slate-200 truncate">{student.name}</p>
              <p className="text-xs text-slate-500">{student.branch} • Sem {student.semester}</p>
            </div>
          </div>
        </div>
      )}
    </aside>
  )
}
