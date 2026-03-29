'use client'

import { useEffect, useState } from 'react'
import { Plus, Trash2, Trophy } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'
import { useStudent } from '@/context/StudentContext'
import { scoresAPI, analyticsAPI } from '@/lib/api'
import { TestScore } from '@/lib/types'
import NoStudent from '@/components/NoStudent'

const SUBJECTS = ['Mathematics', 'Physics', 'Chemistry', 'Programming', 'Data Structures',
  'AI/ML', 'DBMS', 'Networks', 'OS', 'English', 'Other']
const TEST_TYPES = ['Quiz', 'Assignment', 'Midterm', 'Final', 'Lab', 'Project', 'Other']
const today = () => new Date().toISOString().split('T')[0]

const TOOLTIP_STYLE = {
  backgroundColor: '#0d0d1f', border: '1px solid #1a1a3a', borderRadius: 8, color: '#e2e8f0', fontSize: 12,
}

export default function ScoresPage() {
  const { student } = useStudent()
  const [scores, setScores] = useState<TestScore[]>([])
  const [subjectStats, setSubjectStats] = useState<{ subject: string; avg_pct: number; count: number }[]>([])
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [form, setForm] = useState({ subject: '', score: '', max_score: '100', test_type: 'Quiz', date: today() })
  const [error, setError] = useState('')

  const fetchData = async () => {
    if (!student) return
    setLoading(true)
    try {
      const [s, a] = await Promise.all([scoresAPI.getByStudent(student.id), analyticsAPI.get(student.id)])
      setScores(s.data)
      setSubjectStats(a.data.scores_by_subject)
    } finally { setLoading(false) }
  }

  useEffect(() => { fetchData() }, [student])

  const handleAdd = async () => {
    if (!form.subject || !form.score || !form.date) { setError('Subject, score, and date required'); return }
    setSubmitting(true); setError('')
    try {
      await scoresAPI.add({
        student_id: student!.id, subject: form.subject, score: parseFloat(form.score),
        max_score: parseFloat(form.max_score), test_type: form.test_type, date: form.date,
      })
      setForm({ subject: '', score: '', max_score: '100', test_type: 'Quiz', date: today() })
      setShowForm(false)
      await fetchData()
    } catch (e: unknown) {
      const err = e as { response?: { data?: { detail?: string } } }
      setError(err?.response?.data?.detail || 'Failed to add score')
    }
    setSubmitting(false)
  }

  const pct = (score: number, max: number) => Math.round((score / max) * 100)
  const pctColor = (p: number) => p >= 75 ? 'text-green-400' : p >= 50 ? 'text-yellow-400' : 'text-red-400'

  if (!student) return <NoStudent />

  const overallAvg = subjectStats.length
    ? Math.round(subjectStats.reduce((a, s) => a + s.avg_pct, 0) / subjectStats.length)
    : null

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Test Scores</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            {scores.length} scores recorded
            {overallAvg !== null && ` · Overall average: ${overallAvg}%`}
          </p>
        </div>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          <Plus size={16} /> Add Score
        </button>
      </div>

      {/* Add Form */}
      {showForm && (
        <div className="card border border-purple-700/30 space-y-4">
          <h3 className="text-sm font-semibold text-purple-300">Record Test Score</h3>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Subject *</label>
              <select className="input-field" value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}>
                <option value="">Select subject...</option>
                {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Test Type</label>
              <select className="input-field" value={form.test_type} onChange={e => setForm({ ...form, test_type: e.target.value })}>
                {TEST_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Score Obtained *</label>
              <input type="number" className="input-field" placeholder="e.g. 78" step="0.5"
                value={form.score} onChange={e => setForm({ ...form, score: e.target.value })} />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Maximum Score</label>
              <input type="number" className="input-field" placeholder="100"
                value={form.max_score} onChange={e => setForm({ ...form, max_score: e.target.value })} />
            </div>
            <div>
              <label className="text-xs text-slate-400 mb-1 block">Date *</label>
              <input type="date" className="input-field" value={form.date}
                onChange={e => setForm({ ...form, date: e.target.value })} />
            </div>
            {form.score && form.max_score && (
              <div className="flex items-end">
                <div className="w-full rounded-lg p-3 text-center" style={{ background: '#0d0d1f', border: '1px solid #1a1a3a' }}>
                  <p className="text-xs text-slate-400">Percentage</p>
                  <p className={`text-2xl font-bold ${pctColor(pct(parseFloat(form.score), parseFloat(form.max_score)))}`}>
                    {pct(parseFloat(form.score), parseFloat(form.max_score))}%
                  </p>
                </div>
              </div>
            )}
          </div>
          {error && <p className="text-red-400 text-xs">{error}</p>}
          <div className="flex gap-2">
            <button onClick={handleAdd} disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : 'Add Score'}
            </button>
            <button onClick={() => setShowForm(false)} className="btn-secondary">Cancel</button>
          </div>
        </div>
      )}

      {/* Subject Performance Chart */}
      {subjectStats.length > 0 && (
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-200 mb-4">Average Score by Subject</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={subjectStats.map(s => ({ subject: s.subject, avg: Math.round(s.avg_pct), tests: s.count }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1a3a" />
              <XAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
              <Tooltip contentStyle={TOOLTIP_STYLE} formatter={(v) => [`${v}%`, 'Avg Score']} />
              <Bar dataKey="avg" fill="#06b6d4" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Scores list */}
      {loading ? (
        <div className="flex justify-center py-8">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : scores.length === 0 ? (
        <div className="card text-center py-12">
          <Trophy size={40} className="text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 text-sm">No scores recorded yet. Add your first test score!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {scores.map(s => {
            const p = pct(s.score, s.max_score)
            return (
              <div key={s.id} className="card flex items-center gap-4 hover:border-purple-700/30 transition-all">
                <div className={`w-12 h-12 rounded-lg flex items-center justify-center shrink-0 font-bold text-sm ${
                  p >= 75 ? 'bg-green-900/30 text-green-400' : p >= 50 ? 'bg-yellow-900/30 text-yellow-400' : 'bg-red-900/30 text-red-400'
                }`}>{p}%</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-slate-200 text-sm">{s.subject}</span>
                    <span className="text-xs px-2 py-0.5 rounded-full"
                      style={{ background: '#1a1a3a', color: '#94a3b8' }}>{s.test_type}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5">{s.score}/{s.max_score} · {s.date}</p>
                </div>
                <button onClick={() => { scoresAPI.delete(s.id); setScores(prev => prev.filter(x => x.id !== s.id)) }}
                  className="text-slate-600 hover:text-red-400 transition-colors p-1">
                  <Trash2 size={14} />
                </button>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
