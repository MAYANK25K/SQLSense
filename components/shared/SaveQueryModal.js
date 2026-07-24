// components/shared/SaveQueryModal.js
'use client'

import { useState } from 'react'
import { X, Bookmark, Loader2, AlertCircle } from 'lucide-react'
import { cn } from '@/lib/utils'

export default function SaveQueryModal({ query, onClose, onSuccess }) {
  const [name, setName] = useState(
    query?.question
      ? query.question.slice(0, 60)
      : ''
  )
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  async function handleSave() {
    if (!name.trim()) return
    setStatus('loading')
    setError('')

    try {
      const res = await fetch('/api/saved', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim() || null,
          question: query.question,
          sql: query.sql,
          connectionId: query.connectionId,
        }),
      })

      const data = await res.json()

      if (!res.ok) {
        setStatus('error')
        setError(data.error || 'Failed to save.')
        return
      }

      onSuccess(data)
    } catch {
      setStatus('error')
      setError('Network error. Please try again.')
    }
  }

  const inputClass =
    'w-full px-3 py-2 text-sm border border-gray-200 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent placeholder:text-gray-400'

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      <div className="relative bg-white rounded-2xl shadow-2xl w-full max-w-sm mx-4 animate-[slideUp_0.2s_ease-out]">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2">
            <Bookmark className="w-4 h-4 text-violet-600" />
            <h2 className="text-sm font-semibold text-gray-900">Save Query</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="px-5 py-4 space-y-3">
          {/* Preview SQL snippet */}
          {query?.sql && (
            <div className="px-3 py-2 bg-gray-50 border border-gray-100 rounded-lg">
              <p className="text-xs font-mono text-gray-500 truncate">{query.sql}</p>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Name <span className="text-red-400">*</span>
            </label>
            <input
              className={inputClass}
              placeholder="e.g. Monthly revenue by product"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">
              Description{' '}
              <span className="text-gray-400 font-normal">(optional)</span>
            </label>
            <textarea
              className={cn(inputClass, 'resize-none')}
              placeholder="What does this query do?"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {status === 'error' && (
            <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-100 rounded-lg">
              <AlertCircle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
              <p className="text-xs text-red-600">{error}</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-gray-100 flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim() || status === 'loading'}
            className={cn(
              'flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-lg transition-colors',
              !name.trim() || status === 'loading'
                ? 'bg-violet-300 text-white cursor-not-allowed'
                : 'bg-violet-600 text-white hover:bg-violet-700'
            )}
          >
            {status === 'loading' ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Bookmark className="w-3.5 h-3.5" />
                Save
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}