'use client'

import { useState } from 'react'
import { Plus, ChevronDown, UserCheck } from 'lucide-react'
import { useStudent } from '@/context/StudentContext'
import { studentsAPI } from '@/lib/api'
import { Student } from '@/lib/types'

export default function StudentSelector() {
  const { student, students, setStudent, refreshStudents } = useStudent()
  const [open, setOpen] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', branch: '', semester: '1' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleCreate = async () => {
    if (!form.name || !form.email) { setError('Name and email required'); return }
    setLoading(true); setError('')
    try {
      const res = await studentsAPI.create({ ...form, semester: parseInt(form.semester) })
      await refreshStudents()
      const newStudent = await studentsAPI.getById(res.data.id)
      setStudent(newStudent.data)
      setShowForm(false); setOpen(false)
      setForm({ name: '', email: '', branch: '', semester: '1' })
    } catch (e: unknown) {
      const err = e as { response?: { data?: { detail?: string } } }
      setError(err?.response?.data?.detail || 'Failed to create student')
    }
    setLoading(false)
  }

  if (!student && !showForm) {
    return (
      <div className="space-y-2">
        <p className="text-xs text-slate-500 px-1">No student selected</p>
        {students.length > 0 && (
          <select
            className="input-field text-xs"
            onChange={e => {
              const s = students.find((st: Student) => st.id === parseInt(e.target.value))
              if (s) setStudent(s)
            }}
            defaultValue=""
          >
            <option value="" disabled>Select student...</option>
            {students.map((s: Student) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        )}
        <button onClick={() => setShowForm(true)} className="btn-primary w-full text-xs justify-center py-1.5">
          <Plus size={12} /> New Student
        </button>
      </div>
    )
  }

  if (showForm) {
    return (
      <div className="space-y-2">
        <p className="text-xs font-medium text-purple-400">Create Profile</p>
        <input className="input-field text-xs" placeholder="Full Name*" value={form.name}
          onChange={e => setForm({ ...form, name: e.target.value })} />
        <input className="input-field text-xs" placeholder="Email*" value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })} />
        <input className="input-field text-xs" placeholder="Branch (e.g. AI/ML)" value={form.branch}
          onChange={e => setForm({ ...form, branch: e.target.value })} />
        <input className="input-field text-xs" type="number" placeholder="Semester" min="1" max="8"
          value={form.semester} onChange={e => setForm({ ...form, semester: e.target.value })} />
        {error && <p className="text-red-400 text-xs">{error}</p>}
        <div className="flex gap-1">
          <button onClick={handleCreate} disabled={loading}
            className="btn-primary flex-1 text-xs justify-center py-1.5">
            {loading ? '...' : 'Create'}
          </button>
          <button onClick={() => setShowForm(false)}
            className="btn-secondary flex-1 text-xs justify-center py-1.5">
            Cancel
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="relative">
      <button onClick={() => setOpen(!open)}
        className="flex items-center gap-2 w-full text-left hover:bg-white/5 rounded-lg px-2 py-1.5 transition-colors">
        <UserCheck size={13} className="text-purple-400 shrink-0" />
        <span className="text-xs text-slate-300 truncate flex-1">{student?.name}</span>
        <ChevronDown size={12} className={`text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-0 top-full mt-1 w-full rounded-lg overflow-hidden z-50"
          style={{ background: '#0d0d1f', border: '1px solid #1a1a3a' }}>
          {students.map((s: Student) => (
            <button key={s.id} onClick={() => { setStudent(s); setOpen(false) }}
              className={`w-full text-left px-3 py-2 text-xs hover:bg-purple-700/20 transition-colors ${s.id === student?.id ? 'text-purple-300' : 'text-slate-300'}`}>
              {s.name}
            </button>
          ))}
          <button onClick={() => { setShowForm(true); setOpen(false) }}
            className="w-full text-left px-3 py-2 text-xs text-cyan-400 hover:bg-cyan-500/10 transition-colors flex items-center gap-1 border-t"
            style={{ borderColor: '#1a1a3a' }}>
            <Plus size={11} /> Add student
          </button>
        </div>
      )}
    </div>
  )
}
