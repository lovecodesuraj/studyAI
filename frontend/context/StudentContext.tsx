'use client'

import { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { Student } from '@/lib/types'
import { studentsAPI } from '@/lib/api'

interface StudentContextType {
  student: Student | null
  students: Student[]
  setStudent: (s: Student | null) => void
  refreshStudents: () => Promise<void>
  loading: boolean
}

const StudentContext = createContext<StudentContextType>({
  student: null,
  students: [],
  setStudent: () => {},
  refreshStudents: async () => {},
  loading: true,
})

export function StudentProvider({ children }: { children: ReactNode }) {
  const [student, setStudentState] = useState<Student | null>(null)
  const [students, setStudents] = useState<Student[]>([])
  const [loading, setLoading] = useState(true)

  const refreshStudents = async () => {
    try {
      const res = await studentsAPI.getAll()
      setStudents(res.data)
    } catch {
      setStudents([])
    }
  }

  useEffect(() => {
    const init = async () => {
      await refreshStudents()
      const saved = localStorage.getItem('studentId')
      if (saved) {
        try {
          const res = await studentsAPI.getById(parseInt(saved))
          setStudentState(res.data)
        } catch {
          localStorage.removeItem('studentId')
        }
      }
      setLoading(false)
    }
    init()
  }, [])

  const setStudent = (s: Student | null) => {
    setStudentState(s)
    if (s) localStorage.setItem('studentId', String(s.id))
    else localStorage.removeItem('studentId')
  }

  return (
    <StudentContext.Provider value={{ student, students, setStudent, refreshStudents, loading }}>
      {children}
    </StudentContext.Provider>
  )
}

export const useStudent = () => useContext(StudentContext)
