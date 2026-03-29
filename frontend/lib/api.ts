import axios from 'axios'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

const api = axios.create({ baseURL: API_URL })

export const studentsAPI = {
  create: (data: { name: string; email: string; branch?: string; semester?: number }) =>
    api.post('/api/students/', data),
  getAll: () => api.get('/api/students/'),
  getById: (id: number) => api.get(`/api/students/${id}`),
  delete: (id: number) => api.delete(`/api/students/${id}`),
}

export const sessionsAPI = {
  add: (data: {
    student_id: number; subject: string; duration_minutes: number
    date: string; notes?: string; productivity_score?: number
  }) => api.post('/api/sessions/', data),
  getByStudent: (studentId: number) => api.get(`/api/sessions/${studentId}`),
  delete: (id: number) => api.delete(`/api/sessions/${id}`),
}

export const scoresAPI = {
  add: (data: {
    student_id: number; subject: string; score: number
    max_score?: number; test_type?: string; date: string
  }) => api.post('/api/scores/', data),
  getByStudent: (studentId: number) => api.get(`/api/scores/${studentId}`),
  delete: (id: number) => api.delete(`/api/scores/${id}`),
}

export const attendanceAPI = {
  add: (data: { student_id: number; subject: string; date: string; status: string }) =>
    api.post('/api/attendance/', data),
  getByStudent: (studentId: number) => api.get(`/api/attendance/${studentId}`),
}

export const analyticsAPI = {
  get: (studentId: number) => api.get(`/api/analytics/${studentId}`),
  getSubjects: (studentId: number) => api.get(`/api/analytics/${studentId}/subjects`),
}

export const aiAPI = {
  analyze: (studentId: number) => api.get(`/api/ai/analyze/${studentId}`),
  generateSchedule: (studentId: number, preferences?: string) =>
    api.post('/api/ai/schedule', { student_id: studentId, preferences }),
  chat: (studentId: number, message: string) =>
    api.post('/api/ai/chat', { student_id: studentId, message }),
  weeklyReport: (studentId: number) => api.get(`/api/ai/report/${studentId}`),
  pastInsights: (studentId: number) => api.get(`/api/ai/insights/${studentId}`),
}
