// components/query/QueryStatus.js
'use client'

import { Loader2, AlertCircle, CheckCircle, XCircle } from 'lucide-react'

export default function QueryStatus({ status, message }) {
  if (status === 'idle') return null

  const config = {
    generating: {
      icon: <Loader2 className="w-4 h-4 animate-spin text-violet-500" />,
      bg: 'bg-violet-50 border-violet-100',
      text: 'text-violet-700',
      label: message || 'Asking Gemini…',
    },
    executing: {
      icon: <Loader2 className="w-4 h-4 animate-spin text-blue-500" />,
      bg: 'bg-blue-50 border-blue-100',
      text: 'text-blue-700',
      label: message || 'Running query…',
    },
    success: {
      icon: <CheckCircle className="w-4 h-4 text-green-500" />,
      bg: 'bg-green-50 border-green-100',
      text: 'text-green-700',
      label: message || 'Success',
    },
    error: {
      icon: <XCircle className="w-4 h-4 text-red-500" />,
      bg: 'bg-red-50 border-red-100',
      text: 'text-red-700',
      label: message || 'Something went wrong',
    },
    unsupported: {
      icon: <AlertCircle className="w-4 h-4 text-amber-500" />,
      bg: 'bg-amber-50 border-amber-100',
      text: 'text-amber-700',
      label: message || 'Question not supported',
    },
  }

  const c = config[status]
  if (!c) return null

  return (
    <div className={`flex items-center gap-2.5 px-4 py-3 rounded-xl border ${c.bg}`}>
      {c.icon}
      <p className={`text-sm ${c.text}`}>{c.label}</p>
    </div>
  )
}