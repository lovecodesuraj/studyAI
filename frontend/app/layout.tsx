import type { Metadata } from 'next'
import './globals.css'
import { StudentProvider } from '@/context/StudentContext'
import Sidebar from '@/components/Sidebar'

export const metadata: Metadata = {
  title: 'StudyAI - Student Productivity Tracker',
  description: 'AI-powered student productivity and learning pattern analysis',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="flex min-h-screen" style={{ background: '#050510' }}>
        <StudentProvider>
          <Sidebar />
          <main className="flex-1 ml-64 p-6 overflow-auto">
            {children}
          </main>
        </StudentProvider>
      </body>
    </html>
  )
}
