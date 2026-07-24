// components/history/HistoryItem.js
'use client'

import { useState } from 'react'
import {
  ChevronDown, ChevronUp, Bookmark, Trash2,
  CheckCircle, XCircle, Clock, Database
} from 'lucide-react'
import { cn, formatDate, formatMs } from '@/lib/utils'
import SaveQueryModal from '@/components/shared/SaveQueryModal'

export default function HistoryItem({ item, onDelete, onSaved }) {
  const [expanded, setExpanded] = useState(false)
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [deleting, setDeleting] = useState(false)

  async function handleDelete() {
    setDeleting(true)
    try {
      await fetch(`/api/history/${item.id}`, { method: 'DELETE' })
      onDelete(item.id)
    } finally {
      setDeleting(false)
    }
  }

  const isSuccess = item.status === 'success'

  return (
    <>
      <div className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-sm transition-shadow">
        {/* Main row */}
        <div className="flex items-start gap-3 p-4">
          {/* Status icon */}
          <div className="flex-shrink-0 mt-0.5">
            {isSuccess ? (
              <CheckCircle className="w-4 h-4 text-green-500" />
            ) : (
              <XCircle className="w-4 h-4 text-red-400" />
            )}
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {item.question}
            </p>

            <div className="flex items-center gap-3 mt-1 flex-wrap">
              {item.connection && (
                <span className="flex items-center gap-1 text-xs text-gray-400">
                  <Database className="w-3 h-3" />
                  {item.connection.name}
                </span>
              )}
              {item.executionTimeMs != null && (
                <span className="flex items-center gap-1 text-xs text-gray-400">
                  <Clock className="w-3 h-3" />
                  {formatMs(item.executionTimeMs)}
                </span>
              )}
              {isSuccess && item.rowCount != null && (
                <span className="text-xs text-gray-400">
                  {item.rowCount} {item.rowCount === 1 ? 'row' : 'rows'}
                </span>
              )}
              <span className="text-xs text-gray-400">{formatDate(item.createdAt)}</span>
            </div>

            {/* Error preview */}
            {!isSuccess && item.error && (
              <p className="mt-1.5 text-xs text-red-500 truncate">{item.error}</p>
            )}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1.5 flex-shrink-0">
            {isSuccess && (
              <button
                onClick={() => setShowSaveModal(true)}
                className="p-1.5 text-gray-400 hover:text-violet-600 hover:bg-violet-50 rounded-lg transition-colors"
                title="Save query"
              >
                <Bookmark className="w-3.5 h-3.5" />
              </button>
            )}
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-40"
              title="Delete"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setExpanded((v) => !v)}
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              {expanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Expanded SQL */}
        {expanded && (
          <div className="border-t border-gray-100 px-4 py-3 bg-gray-50">
            {item.explanation && (
              <p className="text-xs text-violet-700 mb-2 italic">{item.explanation}</p>
            )}
            <pre className="text-xs font-mono text-gray-700 whitespace-pre-wrap break-words leading-relaxed">
              {item.sql}
            </pre>
            {!isSuccess && item.error && (
              <p className="mt-2 text-xs text-red-500 bg-red-50 border border-red-100 rounded p-2">
                {item.error}
              </p>
            )}
          </div>
        )}
      </div>

      {showSaveModal && (
        <SaveQueryModal
          query={{
            question: item.question,
            sql: item.sql,
            connectionId: item.connectionId,
          }}
          onClose={() => setShowSaveModal(false)}
          onSuccess={(saved) => {
            setShowSaveModal(false)
            onSaved?.(saved)
          }}
        />
      )}
    </>
  )
}