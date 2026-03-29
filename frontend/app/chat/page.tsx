'use client'

import { useState, useRef, useEffect } from 'react'
import { Send, MessageSquare, Bot, User, Sparkles } from 'lucide-react'
import { useStudent } from '@/context/StudentContext'
import { aiAPI } from '@/lib/api'
import NoStudent from '@/components/NoStudent'

interface Message {
  role: 'user' | 'ai'
  content: string
  timestamp: Date
}

const SUGGESTIONS = [
  "How can I improve my weakest subject?",
  "What study technique works best for me based on my data?",
  "Create a quick revision plan for tomorrow",
  "Why are my scores dropping? What should I do?",
  "How many hours should I study per day?",
  "Give me motivational tips to stay consistent",
]

export default function ChatPage() {
  const { student } = useStudent()
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  if (!student) return <NoStudent />

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return
    const userMsg: Message = { role: 'user', content: text.trim(), timestamp: new Date() }
    setMessages(prev => [...prev, userMsg])
    setInput('')
    setLoading(true)

    try {
      const res = await aiAPI.chat(student.id, text.trim())
      const aiMsg: Message = { role: 'ai', content: res.data.response, timestamp: new Date() }
      setMessages(prev => [...prev, aiMsg])
    } catch {
      const errMsg: Message = {
        role: 'ai', content: 'Sorry, I could not process your request. Please try again.',
        timestamp: new Date(),
      }
      setMessages(prev => [...prev, errMsg])
    }
    setLoading(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(input) }
  }

  const formatTime = (d: Date) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  return (
    <div className="max-w-3xl mx-auto flex flex-col h-[calc(100vh-6rem)]">
      {/* Header */}
      <div className="flex items-center gap-3 mb-4 shrink-0">
        <div className="w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg,#7c3aed,#06b6d4)' }}>
          <MessageSquare size={20} className="text-white" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-slate-100">AI Study Coach</h1>
          <p className="text-slate-400 text-sm">Ask anything about your studies · Powered by Gemini AI</p>
        </div>
        <div className="ml-auto flex items-center gap-1 px-2 py-1 rounded-full text-xs"
          style={{ background: 'rgba(34,197,94,0.1)', border: '1px solid rgba(34,197,94,0.3)', color: '#22c55e' }}>
          <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" />
          Online
        </div>
      </div>

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto space-y-4 pr-1 min-h-0">
        {messages.length === 0 && (
          <div className="space-y-6 py-4">
            <div className="text-center">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
                style={{ background: 'linear-gradient(135deg,rgba(124,58,237,0.2),rgba(6,182,212,0.2))', border: '1px solid rgba(124,58,237,0.3)' }}>
                <Sparkles size={28} className="text-purple-400" />
              </div>
              <h3 className="text-slate-200 font-semibold mb-2">Your Personal AI Study Coach</h3>
              <p className="text-slate-500 text-sm max-w-md mx-auto">
                I have access to your study sessions, scores, and performance data.
                Ask me anything about your academics or study strategy.
              </p>
            </div>

            <div>
              <p className="text-xs text-slate-500 mb-3 font-medium">Suggested questions:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {SUGGESTIONS.map((s, i) => (
                  <button key={i} onClick={() => sendMessage(s)}
                    className="text-left text-xs text-slate-300 p-3 rounded-lg hover:border-purple-500/50 transition-all"
                    style={{ background: '#0d0d1f', border: '1px solid #1a1a3a' }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {msg.role === 'ai' && (
              <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                style={{ background: 'linear-gradient(135deg,#7c3aed,#06b6d4)' }}>
                <Bot size={14} className="text-white" />
              </div>
            )}
            <div className={`max-w-[80%] space-y-1 ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col`}>
              <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                msg.role === 'user'
                  ? 'text-white rounded-br-sm'
                  : 'text-slate-200 rounded-bl-sm'
                }`}
                style={msg.role === 'user'
                  ? { background: 'linear-gradient(135deg,#7c3aed,#6d28d9)' }
                  : { background: '#0d0d1f', border: '1px solid #1a1a3a' }}>
                {msg.content}
              </div>
              <span className="text-xs text-slate-600 px-1">{formatTime(msg.timestamp)}</span>
            </div>
            {msg.role === 'user' && (
              <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
                style={{ background: '#1a1a3a' }}>
                <User size={14} className="text-slate-400" />
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
              style={{ background: 'linear-gradient(135deg,#7c3aed,#06b6d4)' }}>
              <Bot size={14} className="text-white" />
            </div>
            <div className="px-4 py-3 rounded-2xl rounded-bl-sm" style={{ background: '#0d0d1f', border: '1px solid #1a1a3a' }}>
              <div className="flex gap-1 items-center h-4">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-1.5 h-1.5 rounded-full bg-purple-400 animate-bounce"
                    style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="shrink-0 mt-4">
        <div className="flex gap-2 items-end p-1 rounded-xl" style={{ background: '#0d0d1f', border: '1px solid #1a1a3a' }}>
          <textarea
            ref={inputRef}
            rows={1}
            className="flex-1 bg-transparent text-sm text-slate-200 placeholder-slate-600 px-3 py-2 resize-none focus:outline-none"
            style={{ maxHeight: '120px', minHeight: '40px' }}
            placeholder="Ask your AI study coach anything..."
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          <button onClick={() => sendMessage(input)} disabled={!input.trim() || loading}
            className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-all mb-0.5"
            style={{
              background: input.trim() && !loading ? 'linear-gradient(135deg,#7c3aed,#06b6d4)' : '#1a1a3a',
              cursor: input.trim() && !loading ? 'pointer' : 'not-allowed',
            }}>
            <Send size={15} className={input.trim() && !loading ? 'text-white' : 'text-slate-600'} />
          </button>
        </div>
        <p className="text-xs text-slate-600 mt-1.5 text-center">
          Press Enter to send · Shift+Enter for new line
        </p>
      </div>
    </div>
  )
}
