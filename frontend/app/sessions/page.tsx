'use client'

import { useEffect, useState } from 'react'
import { Plus, Trash2, BookOpen, Clock, Star } from 'lucide-react'
import { useStudent } from '@/context/StudentContext'
import { sessionsAPI } from '@/lib/api'
import { StudySession } from '@/lib/types'
import NoStudent from '@/components/NoStudent'

const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Programming', 'Data Structures',
  'AI/ML', 'DBMS', 'Networks', 'OS', 'English', 'Other']

const today = () => new Date().toISOString().split('T')[0]

export default function SessionsPage() {
  const { student } = useStudent()
  const [sessions, setSessions] = useState<StudySession[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({
    subject: '', duration_minutes: '', date: today(),
    notes: '', productivity_score: '7',
  })
  const [error, setError] = useState('')

  const fetchSessions = async () => {
    if (!student) return
    setLoading(true)
    try {
      const res = await sessionsAPI.getByStudent(student.id)
      setSessions(res.data)
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchSessions() }, [student])

  const handleAdd = async () => {
    if (!form.subject || !form.duration_minutes || !form.date) { setError('Subject, duration, and date are required'); return }
    setSubmitting(true); setError('')
    try {
      await sessionsAPI.add({
        student_id: student!.id,
        subject: form.subject,
        duration_minutes: parseInt(form.duration_minutes),
        date: form.date,
        notes: form.notes,
        productivity_score: parseInt(form.productivity_score),
      })
      setForm({ subject: '', duration_minutes: '', date: today(), notes: '', productivity_score: '7' })
      setShowForm(false)
      await fetchSessions()
    } catch (e: unknown) {
      const err = e as { response?: { data?: { detail?: string } } }
      setError(err?.response?.data?.detail || 'Failed to add session')
    }
    setSubmitting(false)
  }

  const handleDelete = async (id: number) => {
    await sessionsAPI.delete(id)
    setSessions(prev => prev.filter(s => s.id !== id))
  }

  if (!student) return <NoStudent />

  const totalHours = sessions.reduce((a, s) => a + s.duration_minutes, 0) / 60
  const avgProd = sessions.length ? (sessions.reduce((a, s) => a + s.productivity_score, 0) / sessions.length).toFixed(1) : '—'

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Study Sessions</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            {sessions.length} sessions · {totalHours.toFixed(1)}h total · Avg productivity: {avgProd}/10
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          <Plus size={16} /> Log Session
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="card border border-purple-700/30 space-y-4">
          <h3 className="text-sm font-semibold text-purple-300">New Study Session</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Subject *</label>
              <select className="input-field" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}>
                <option value="">Select subject...</option>
                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Duration (minutes) *</label>
              <input type="number" className="input-field" placeholder="e.g. 90" min="1"
                value={form.duration_minutes} onChange={e => setForm({ ...form, duration_minutes: e.target.value })} />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Date *</label>
              <input type="date" className="input-field" value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })} />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Productivity (1-10)</label>
              <input type="range" min="1" max="10" className="w-full mt-2 accent-purple-500"
                value={form.productivity_score} onChange={e => setForm({ ...form, productivity_score: e.target.value })} />
              <p className="text-xs text-purple-400 mt-0.5 text-right">{form.productivity_score}/10</p>
            </div>
            <div className="col-span-2">
              <label className="text-xs text-slate-400 mb-1 block">Notes (optional)</label>
              <textarea className="input-field resize-none" rows={2} placeholder="What did you cover?"
                value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
            </div>
          </div>
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <div className="flex gap-2">
            <button onClick={handleAdd} disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : 'Add Session'}
            </button>
            <button onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
          </div>
        </div>
      )}

      {/* Sessions List */}
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : sessions.length === 0 ? (
        <div className="card text-center py-12">
          <BookOpen size={40} className="text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 text-sm">No sessions logged yet. Start tracking your study time!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {sessions.map(s => (
            <div key={s.id} className="card flex items-start gap-4 hover:border-purple-700/30 transition-all">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)' }}>
                <BookOpen size={16} className="text-purple-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-medium text-slate-200 text-sm">{s.subject}</span>
                  <span className="text-xs text-slate-500">{s.date}</span>
                </div>
                <div className="flex items-center gap-3 mt-1">
                  <span className="flex items-center gap-1 text-xs text-slate-400">
                    <Clock size={11} /> {s.duration_minutes >= 60
                      ? `${Math.floor(s.duration_minutes / 60)}h ${s.duration_minutes % 60}m`
                      : `${s.duration_minutes}m`}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-amber-400">
                    <Star size={11} fill="currentColor" /> {s.productivity_score}/10
                  </span>
                </div>
                {s.notes && <p className="text-xs text-slate-500 mt-1 truncate">{s.notes}</p>}
              </div>
              <button onClick={() => handleDelete(s.id)}
                className="text-slate-600 hover:text-red-400 transition-colors shrink-0 p-1">
                <Trash2 size={14} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
