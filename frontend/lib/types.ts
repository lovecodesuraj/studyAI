export interface Student {
  id: number
  name: string
  email: string
  branch: string
  semester: number
  created_at: string
}

export interface StudySession {
  id: number
  student_id: number
  subject: string
  duration_minutes: number
  date: string
  notes: string
  productivity_score: number
  created_at: string
}

export interface TestScore {
  id: number
  student_id: number
  subject: string
  score: number
  max_score: number
  test_type: string
  date: string
  created_at: string
}

export interface Analytics {
  total_study_hours: number
  total_sessions: number
  hours_by_subject: { subject: string; minutes: number }[]
  scores_by_subject: { subject: string; avg_pct: number; count: number }[]
  weekly_activity: { date: string; minutes: number }[]
  average_productivity: number
  score_trend: { date: string; avg_pct: number }[]
  weekly_hours: { week: string; minutes: number }[]
}

export interface AIAnalysis {
  overall_assessment: string
  strengths: string[]
  weak_areas: string[]
  patterns: string[]
  productivity_insights: string
  recommendations: string[]
  study_efficiency_score: number
  predicted_performance: string
}

export interface WeeklyReport {
  summary: string
  highlights: string[]
  concerns: string[]
  next_week_focus: string[]
  motivation_message: string
  performance_trend: 'improving' | 'stable' | 'declining'
  weekly_score: number
}

export interface ScheduleItem {
  time: string
  subject: string
  topic: string
  duration_hours: number
  priority: 'high' | 'medium' | 'low'
  tip: string
}

export interface Schedule {
  schedule: Record<string, ScheduleItem[]>
  weekly_goals: string[]
  focus_subjects: string[]
  study_techniques: Record<string, string>
  breaks_strategy: string
  reasoning: string
}
