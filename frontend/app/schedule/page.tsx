'use client'

import { useState } from 'react'
import { Calendar, Sparkles, Clock, RefreshCw, Target, BookOpen, Lightbulb } from 'lucide-react'
import { useStudent } from '@/context/StudentContext'
import { aiAPI } from '@/lib/api'
import { Schedule, ScheduleItem } from '@/lib/types'
import NoStudent from '@/components/NoStudent'

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

const priorityStyle = {
  high:   'tag-high',
  medium: 'tag-medium',
  low:    'tag-low',
}

export default function SchedulePage() {
  const { student } = useStudent()
  const [schedule, setSchedule] = useState<Schedule | null>(null)
  const [loading, setLoading] = useState(false)
  const [preferences, setPreferences] = useState('')
  const [showPrefInput, setShowPrefInput] = useState(false)

  if (!student) return <NoStudent />

  const generate = async () => {
    setLoading(true)
    try {
      const res = await aiAPI.generateSchedule(student.id, preferences || undefined)
      setSchedule(res.data)
    } catch { /* silent */ }
    setLoading(false)
  }

  const totalWeeklyHours = schedule
    ? Object.values(schedule.schedule).reduce((total, day) =>
        total + day.reduce((sum, item) => sum + item.duration_hours, 0), 0)
    : 0

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#7c3aed,#06b6d4)' }}>
            <Calendar size={20} className="text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-100">AI Study Schedule</h1>
            <p className="text-slate-400 text-sm">Personalized 7-day plan based on your performance data</p>
          </div>
        </div>
        <div className="flex gap-2 items-center flex-wrap">
          <button onClick={() => setShowPrefInput(!showPrefInput)} className="btn-secondary text-xs">
            {showPrefInput ? 'Hide' : 'Add'} Preferences
          </button>
          <button onClick={generate} disabled={loading} className="btn-primary">
            {loading
              ? <><RefreshCw size={14} className="animate-spin" /> Generating...</>
              : <><Sparkles size={14} /> {schedule ? 'Regenerate' : 'Generate Schedule'}</>}
          </button>
        </div>
      </div>

      {showPrefInput && (
        <div className="card">
          <label className="text-xs text-slate-400 block mb-2">Study Preferences (optional)</label>
          <textarea className="input-field resize-none" rows={2}
            placeholder="e.g. I prefer studying in mornings, can study 3-4 hours/day, have exams next week, avoid Sundays..."
            value={preferences} onChange={e => setPreferences(e.target.value)} />
        </div>
      )}

      {!schedule && !loading && (
        <div className="card text-center py-20 border-dashed" style={{ border: '2px dashed #1a1a3a' }}>
          <Calendar size={56} className="text-slate-700 mx-auto mb-4" />
          <p className="text-slate-400 font-medium mb-2">No schedule generated yet</p>
          <p className="text-slate-500 text-sm max-w-sm mx-auto">
            Click "Generate Schedule" to get a personalized AI study plan based on your scores, study hours, and weak areas.
          </p>
        </div>
      )}

      {loading && (
        <div className="card text-center py-20">
          <div className="w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Gemini AI is creating your personalized schedule...</p>
          <p className="text-slate-500 text-xs mt-1">Analyzing your performance data</p>
        </div>
      )}

      {schedule && !loading && (
        <div className="space-y-5">
          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <div className="card text-center py-3">
              <p className="text-2xl font-bold gradient-text">{totalWeeklyHours}h</p>
              <p className="text-xs text-slate-500 mt-0.5">Weekly Study</p>
            </div>
            <div className="card text-center py-3">
              <p className="text-lg font-bold text-cyan-400">{schedule.focus_subjects.length}</p>
              <p className="text-xs text-slate-500 mt-0.5">Focus Subjects</p>
            </div>
            <div className="card text-center py-3">
              <p className="text-lg font-bold text-green-400">{schedule.weekly_goals.length}</p>
              <p className="text-xs text-slate-500 mt-0.5">Weekly Goals</p>
            </div>
            <div className="card text-center py-3">
              <p className="text-xs font-medium text-amber-400 leading-tight">{schedule.breaks_strategy.split(' ').slice(0, 3).join(' ')}...</p>
              <p className="text-xs text-slate-500 mt-0.5">Break Strategy</p>
            </div>
          </div>

          {/* AI Reasoning */}
          <div className="card" style={{ borderColor: 'rgba(124,58,237,0.3)' }}>
            <div className="flex items-center gap-2 mb-2">
              <Lightbulb size={14} className="text-purple-400" />
              <p className="text-xs font-semibold text-purple-300">Why this schedule?</p>
            </div>
            <p className="text-sm text-slate-300">{schedule.reasoning}</p>
          </div>

          {/* Weekly Goals */}
          <div className="card">
            <div className="flex items-center gap-2 mb-3">
              <Target size={14} className="text-green-400" />
              <h3 className="text-sm font-semibold text-slate-200">Weekly Goals</h3>
            </div>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2">
              {schedule.weekly_goals.map((g, i) => (
                <li key={i} className="flex items-start gap-2 text-sm text-slate-300">
                  <span className="w-5 h-5 rounded flex items-center justify-center shrink-0 text-xs font-bold"
                    style={{ background: 'rgba(34,197,94,0.15)', color: '#22c55e' }}>{i + 1}</span>
                  {g}
                </li>
              ))}
            </ul>
          </div>

          {/* Focus Subjects & Techniques */}
          {Object.keys(schedule.study_techniques).length > 0 && (
            <div className="card">
              <div className="flex items-center gap-2 mb-3">
                <BookOpen size={14} className="text-cyan-400" />
                <h3 className="text-sm font-semibold text-slate-200">Recommended Study Techniques</h3>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {Object.entries(schedule.study_techniques).map(([subject, technique]) => (
                  <div key={subject} className="flex gap-2 p-2 rounded-lg" style={{ background: '#0d0d1f' }}>
                    <span className="text-xs font-semibold text-cyan-400 shrink-0">{subject}:</span>
                    <span className="text-xs text-slate-300">{technique}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 7-Day Schedule */}
          <h3 className="text-sm font-semibold text-slate-300">7-Day Schedule</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {DAYS.map(day => {
              const items: ScheduleItem[] = schedule.schedule[day] || []
              const dayHours = items.reduce((s, i) => s + i.duration_hours, 0)
              return (
                <div key={day} className="card space-y-3">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-semibold text-slate-200">{day}</h4>
                    {dayHours > 0 && <span className="text-xs text-slate-500">{dayHours}h</span>}
                  </div>
                  {items.length === 0 ? (
                    <p className="text-xs text-slate-600 italic">Rest / Revision day</p>
                  ) : (
                    items.map((item, i) => (
                      <div key={i} className="rounded-lg p-3 space-y-1"
                        style={{ background: '#0d0d1f', border: '1px solid #1a1a3a' }}>
                        <div className="flex items-start justify-between gap-1">
                          <span className="text-xs font-semibold text-purple-300">{item.subject}</span>
                          <span className={priorityStyle[item.priority] || 'tag-low'}>{item.priority}</span>
                        </div>
                        <p className="text-xs text-slate-300">{item.topic}</p>
                        <div className="flex items-center gap-1 text-xs text-slate-500">
                          <Clock size={10} />
                          <span>{item.time}</span>
                        </div>
                        {item.tip && (
                          <p className="text-xs text-cyan-500 italic border-t pt-1" style={{ borderColor: '#1a1a3a' }}>
                            💡 {item.tip}
                          </p>
                        )}
                      </div>
                    ))
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
