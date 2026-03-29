'use client'

import { useState } from 'react'
import { Brain, Sparkles, TrendingUp, TrendingDown, AlertCircle, CheckCircle,
  Lightbulb, Target, BarChart2, RefreshCw, FileText } from 'lucide-react'
import { useStudent } from '@/context/StudentContext'
import { aiAPI } from '@/lib/api'
import { AIAnalysis, WeeklyReport } from '@/lib/types'
import NoStudent from '@/components/NoStudent'

export default function InsightsPage() {
  const { student } = useStudent()
  const [analysis, setAnalysis] = useState<AIAnalysis | null>(null)
  const [report, setReport] = useState<WeeklyReport | null>(null)
  const [loadingAnalysis, setLoadingAnalysis] = useState(false)
  const [loadingReport, setLoadingReport] = useState(false)
  const [tab, setTab] = useState<'analysis' | 'report'>('analysis')

  if (!student) return <NoStudent />

  const fetchAnalysis = async () => {
    setLoadingAnalysis(true)
    try {
      const res = await aiAPI.analyze(student.id)
      setAnalysis(res.data)
    } catch { /* silent */ }
    setLoadingAnalysis(false)
  }

  const fetchReport = async () => {
    setLoadingReport(true)
    try {
      const res = await aiAPI.weeklyReport(student.id)
      setReport(res.data)
    } catch { /* silent */ }
    setLoadingReport(false)
  }

  const trendIcon = (t: string) =>
    t === 'improving' ? <TrendingUp size={14} className="text-green-400" />
      : t === 'declining' ? <TrendingDown size={14} className="text-red-400" />
      : <BarChart2 size={14} className="text-yellow-400" />

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#06b6d4)' }}>
          <Brain size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-100">AI Insights</h1>
          <p className="text-slate-400 text-sm">Powered by Gemini AI · Personalized analysis for {student.name}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 rounded-lg" style={{ background: '#0d0d1f', border: '1px solid #1a1a3a', width: 'fit-content' }}>
        {(['analysis', 'report'] as const).map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
              tab === t ? 'bg-purple-700 text-white' : 'text-slate-400 hover:text-slate-200'
            }`}>
            {t === 'analysis' ? 'Pattern Analysis' : 'Weekly Report'}
          </button>
        ))}
      </div>

      {/* Analysis Tab */}
      {tab === 'analysis' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-slate-400 text-sm">Analyze your study patterns, strengths, and weak areas using AI.</p>
            <button onClick={fetchAnalysis} disabled={loadingAnalysis} className="btn-primary">
              {loadingAnalysis
                ? <><RefreshCw size={14} className="animate-spin" /> Analyzing...</>
                : <><Sparkles size={14} /> Generate Analysis</>}
            </button>
          </div>

          {!analysis && !loadingAnalysis && (
            <div className="card text-center py-16 border-dashed" style={{ border: '2px dashed #1a1a3a' }}>
              <Brain size={48} className="text-slate-700 mx-auto mb-4" />
              <p className="text-slate-400 font-medium mb-2">No analysis yet</p>
              <p className="text-slate-500 text-sm">Click "Generate Analysis" to get AI-powered insights about your learning patterns.</p>
            </div>
          )}

          {loadingAnalysis && (
            <div className="card text-center py-16">
              <div className="w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-slate-400">Gemini AI is analyzing your data...</p>
              <p className="text-slate-500 text-xs mt-1">This may take a few seconds</p>
            </div>
          )}

          {analysis && !loadingAnalysis && (
            <div className="space-y-4">
              {/* Score */}
              <div className="card flex items-center gap-6">
                <div className="relative w-20 h-20 shrink-0">
                  <svg className="w-20 h-20 -rotate-90" viewBox="0 0 80 80">
                    <circle cx="40" cy="40" r="32" fill="none" stroke="#1a1a3a" strokeWidth="8" />
                    <circle cx="40" cy="40" r="32" fill="none" stroke="#7c3aed" strokeWidth="8"
                      strokeDasharray={`${(analysis.study_efficiency_score / 100) * 201} 201`}
                      strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-lg font-bold text-purple-300">{analysis.study_efficiency_score}</span>
                  </div>
                </div>
                <div>
                  <p className="text-xs text-slate-500 mb-1">Study Efficiency Score</p>
                  <p className="text-slate-200 text-sm leading-relaxed">{analysis.overall_assessment}</p>
                  <p className="text-xs text-slate-500 mt-2 italic">{analysis.predicted_performance}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Strengths */}
                <div className="card">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle size={15} className="text-green-400" />
                    <h3 className="text-sm font-semibold text-green-300">Strengths</h3>
                  </div>
                  <ul className="space-y-2">
                    {analysis.strengths.map((s, i) => (
                      <li key={i} className="text-xs text-slate-300 flex gap-2">
                        <span className="text-green-500 shrink-0 mt-0.5">✓</span>{s}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Weak Areas */}
                <div className="card">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertCircle size={15} className="text-red-400" />
                    <h3 className="text-sm font-semibold text-red-300">Areas to Improve</h3>
                  </div>
                  <ul className="space-y-2">
                    {analysis.weak_areas.map((w, i) => (
                      <li key={i} className="text-xs text-slate-300 flex gap-2">
                        <span className="text-red-500 shrink-0 mt-0.5">!</span>{w}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Patterns */}
                <div className="card">
                  <div className="flex items-center gap-2 mb-3">
                    <TrendingUp size={15} className="text-cyan-400" />
                    <h3 className="text-sm font-semibold text-cyan-300">Learning Patterns</h3>
                  </div>
                  <ul className="space-y-2">
                    {analysis.patterns.map((p, i) => (
                      <li key={i} className="text-xs text-slate-300 flex gap-2">
                        <span className="text-cyan-500 shrink-0 mt-0.5">→</span>{p}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Productivity */}
                <div className="card">
                  <div className="flex items-center gap-2 mb-3">
                    <BarChart2 size={15} className="text-orange-400" />
                    <h3 className="text-sm font-semibold text-orange-300">Productivity Insights</h3>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{analysis.productivity_insights}</p>
                </div>
              </div>

              {/* Recommendations */}
              <div className="card border-purple-700/30" style={{ borderColor: 'rgba(124,58,237,0.3)' }}>
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb size={15} className="text-purple-400" />
                  <h3 className="text-sm font-semibold text-purple-300">AI Recommendations</h3>
                </div>
                <ol className="space-y-3">
                  {analysis.recommendations.map((r, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 text-xs font-bold"
                        style={{ background: 'rgba(124,58,237,0.25)', color: '#a855f7' }}>{i + 1}</span>
                      <p className="text-sm text-slate-300">{r}</p>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Report Tab */}
      {tab === 'report' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-slate-400 text-sm">Get an AI-generated summary of your last 7 days.</p>
            <button onClick={fetchReport} disabled={loadingReport} className="btn-primary">
              {loadingReport
                ? <><RefreshCw size={14} className="animate-spin" /> Generating...</>
                : <><FileText size={14} /> Generate Report</>}
            </button>
          </div>

          {!report && !loadingReport && (
            <div className="card text-center py-16 border-dashed" style={{ border: '2px dashed #1a1a3a' }}>
              <FileText size={48} className="text-slate-700 mx-auto mb-4" />
              <p className="text-slate-400 font-medium mb-2">No report yet</p>
              <p className="text-slate-500 text-sm">Generate your weekly AI report to see a summary of the past 7 days.</p>
            </div>
          )}

          {loadingReport && (
            <div className="card text-center py-16">
              <div className="w-12 h-12 border-2 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-slate-400">Generating your weekly report...</p>
            </div>
          )}

          {report && !loadingReport && (
            <div className="space-y-4">
              {/* Header card */}
              <div className="card" style={{ background: 'linear-gradient(135deg,rgba(124,58,237,0.15),rgba(6,182,212,0.1))' }}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <p className="text-slate-200 text-sm leading-relaxed">{report.summary}</p>
                    <p className="text-purple-300 text-sm italic mt-3">"{report.motivation_message}"</p>
                  </div>
                  <div className="text-center shrink-0">
                    <div className="text-3xl font-bold gradient-text">{report.weekly_score}</div>
                    <p className="text-xs text-slate-500">Weekly Score</p>
                    <div className="flex items-center gap-1 justify-center mt-1">
                      {trendIcon(report.performance_trend)}
                      <span className="text-xs capitalize text-slate-400">{report.performance_trend}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <div className="card">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle size={14} className="text-green-400" />
                    <h4 className="text-xs font-semibold text-green-300">Highlights</h4>
                  </div>
                  <ul className="space-y-2">
                    {report.highlights.map((h, i) => (
                      <li key={i} className="text-xs text-slate-300 flex gap-2">
                        <span className="text-green-500 shrink-0">★</span>{h}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="card">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertCircle size={14} className="text-yellow-400" />
                    <h4 className="text-xs font-semibold text-yellow-300">Concerns</h4>
                  </div>
                  <ul className="space-y-2">
                    {report.concerns.map((c, i) => (
                      <li key={i} className="text-xs text-slate-300 flex gap-2">
                        <span className="text-yellow-500 shrink-0">⚠</span>{c}
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="card">
                  <div className="flex items-center gap-2 mb-3">
                    <Target size={14} className="text-purple-400" />
                    <h4 className="text-xs font-semibold text-purple-300">Next Week Focus</h4>
                  </div>
                  <ul className="space-y-2">
                    {report.next_week_focus.map((f, i) => (
                      <li key={i} className="text-xs text-slate-300 flex gap-2">
                        <span className="text-purple-500 shrink-0">→</span>{f}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
