'use client'

import { useEffect, useState } from 'react'
import { Clock, BookOpen, Trophy, Zap, TrendingUp, BarChart2 } from 'lucide-react'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, RadarChart, Radar, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis,
} from 'recharts'
import { useStudent } from '@/context/StudentContext'
import { analyticsAPI } from '@/lib/api'
import { Analytics } from '@/lib/types'
import StatCard from '@/components/StatCard'
import NoStudent from '@/components/NoStudent'

const TOOLTIP_STYLE = {
  backgroundColor: '#0d0d1f', border: '1px solid #1a1a3a', borderRadius: 8,
  color: '#e2e8f0', fontSize: 12,
}

export default function DashboardPage() {
  const { student } = useStudent()
  const [analytics, setAnalytics] = useState<Analytics | null>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!student) return
    setLoading(true)
    analyticsAPI.get(student.id).then(r => { setAnalytics(r.data); setLoading(false) }).catch(() => setLoading(false))
  }, [student])

  if (!student) return <NoStudent />

  const radarData = analytics?.scores_by_subject.map(s => ({
    subject: s.subject.length > 8 ? s.subject.slice(0, 8) + '…' : s.subject,
    score: Math.round(s.avg_pct),
  })) || []

  const weeklyData = analytics?.weekly_activity.map(d => ({
    day: d.date.slice(5),
    hours: +(d.minutes / 60).toFixed(1),
  })) || []

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-100">
          Welcome back, <span className="gradient-text">{student.name}</span>
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          {student.branch} · Semester {student.semester} · Here's your productivity overview
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Study Hours" value={analytics?.total_study_hours ?? '—'}
          subtitle="All time" icon={Clock} color="purple" />
        <StatCard title="Study Sessions" value={analytics?.total_sessions ?? '—'}
          subtitle="Logged sessions" icon={BookOpen} color="cyan" />
        <StatCard
          title="Avg Score"
          value={analytics?.scores_by_subject.length
            ? Math.round(analytics.scores_by_subject.reduce((a, s) => a + s.avg_pct, 0) / analytics.scores_by_subject.length) + '%'
            : '—'}
          subtitle="Across subjects" icon={Trophy} color="green" />
        <StatCard title="Productivity" value={analytics?.average_productivity ? analytics.average_productivity + '/10' : '—'}
          subtitle="Self-rated average" icon={Zap} color="orange" />
      </div>

      {loading && (
        <div className="flex justify-center py-8">
          <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {analytics && !loading && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Weekly Activity */}
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <BarChart2 size={16} className="text-purple-400" />
              <h3 className="text-sm font-semibold text-slate-200">Study Hours – Last 7 Days</h3>
            </div>
            {weeklyData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={weeklyData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a1a3a" />
                  <XAxis dataKey="day" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="hours" fill="#7c3aed" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-slate-500 text-sm text-center py-12">No sessions this week. Log your first session!</p>
            )}
          </div>

          {/* Subject Radar */}
          <div className="card">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={16} className="text-cyan-400" />
              <h3 className="text-sm font-semibold text-slate-200">Subject Performance (%)</h3>
            </div>
            {radarData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="#1a1a3a" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <PolarRadiusAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <Radar dataKey="score" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.3} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                </RadarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-slate-500 text-sm text-center py-12">No scores yet. Add your test scores!</p>
            )}
          </div>

          {/* Score Trend */}
          {analytics.score_trend.length > 0 && (
            <div className="card">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={16} className="text-green-400" />
                <h3 className="text-sm font-semibold text-slate-200">Score Trend – Last 30 Days</h3>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={analytics.score_trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a1a3a" />
                  <XAxis dataKey="date" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Line dataKey="avg_pct" stroke="#22c55e" strokeWidth={2} dot={{ r: 4, fill: '#22c55e' }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {/* Hours by Subject */}
          {analytics.hours_by_subject.length > 0 && (
            <div className="card">
              <div className="flex items-center gap-2 mb-4">
                <Clock size={16} className="text-orange-400" />
                <h3 className="text-sm font-semibold text-slate-200">Hours by Subject</h3>
              </div>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={analytics.hours_by_subject.map(s => ({ subject: s.subject, hours: +(s.minutes / 60).toFixed(1) }))} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a1a3a" />
                  <XAxis type="number" tick={{ fill: '#94a3b8', fontSize: 11 }} />
                  <YAxis type="category" dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 11 }} width={80} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="hours" fill="#f97316" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {!analytics && !loading && (
        <div className="card text-center py-12">
          <p className="text-slate-400 text-sm">Log study sessions and scores to see analytics here.</p>
        </div>
      )}
    </div>
  )
}
