// components/query/ConnectionSelector.js
'use client'

import { Database, ChevronDown, AlertCircle } from 'lucide-react'

export default function ConnectionSelector({ connections, selectedId, onChange }) {
  if (!connections.length) {
    return (
      <div className="flex items-center gap-2 px-3 py-2 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-700">
        <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
        No connections yet —{' '}
        <a href="/connections" className="underline font-medium">
          add one first
        </a>
      </div>
    )
  }

  const selected = connections.find((c) => c.id === selectedId)

  return (
    <div className="relative">
      <div className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none">
        <Database className="w-3.5 h-3.5 text-gray-400" />
      </div>
      <select
        value={selectedId || ''}
        onChange={(e) => onChange(e.target.value)}
        className="w-full pl-8 pr-8 py-2 text-sm border border-gray-200 rounded-lg bg-white appearance-none focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent text-gray-700"
      >
        <option value="" disabled>
          Select a connection…
        </option>
        {connections.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name} — {c.host}/{c.database}
            {c.isDefault ? ' (default)' : ''}
          </option>
        ))}
      </select>
      <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
        <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
      </div>
    </div>
  )
}