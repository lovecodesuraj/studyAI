import { UserPlus } from 'lucide-react'

export default function NoStudent() {
  return (
    <div className="flex flex-col items-center justify-center h-64 text-center">
      <div className="w-14 h-14 rounded-full flex items-center justify-center mb-4"
        style={{ background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)' }}>
        <UserPlus size={24} className="text-purple-400" />
      </div>
      <h3 className="text-slate-200 font-semibold mb-2">No Student Selected</h3>
      <p className="text-slate-500 text-sm max-w-xs">
        Use the sidebar to select an existing student or create a new profile to get started.
      </p>
    </div>
  )
}
