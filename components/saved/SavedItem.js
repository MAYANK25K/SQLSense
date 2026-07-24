// components/saved/SavedItem.js
'use client'

import { useState } from 'react'
import {
  ChevronDown, ChevronUp, Trash2, Play,
  Database, Clock, Pencil, Check, X
} from 'lucide-react'
import { cn, formatDate } from '@/lib/utils'
import { useRouter } from 'next/navigation'

export default function SavedItem({ item, onDelete, onUpdate }) {
  const router = useRouter()
  const [expanded, setExpanded] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [editing, setEditing] = useState(false)
  const [editName, setEditName] = useState(item.name)
  const [editDesc, setEditDesc] = useState(item.description || '')
  const [saving, setSaving] = useState(false)

  async function handleDelete() {
    if (!confirm(`Delete "${item.name}"?`)) return
    setDeleting(true)
    try {
      await fetch(`/api/saved/${item.id}`, { method: 'DELETE' })
      onDelete(item.id)
    } finally {
      setDeleting(false)
    }
  }

  async function handleSaveEdit() {
    if (!editName.trim()) return
    setSaving(true)
    try {
      const res = await fetch(`/api/saved/${item.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: editName, description: editDesc }),
      })
      const updated = await res.json()
      onUpdate(updated)
      setEditing(false)
    } finally {
      setSaving(false)
    }
  }

  function handleRun() {
    // Encode SQL into URL params and navigate to query page
    const params = new URLSearchParams({
      sql: item.sql,
      question: item.question,
      connectionId: item.connectionId,
    })
    router.push(`/query?${params.toString()}`)
  }

  return (
    <div className="bg-white border border-gray-200 rounded-xl overflow-hidden hover:shadow-sm transition-shadow">
      <div className="flex items-start gap-3 p-4">
        {/* Left: name + meta */}
        <div className="flex-1 min-w-0">
          {editing ? (
            <div className="space-y-2">
              <input
                autoFocus
                className="w-full px-2.5 py-1.5 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
              />
              <input
                className="w-full px-2.5 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-violet-500 text-gray-500"
                placeholder="Description (optional)"
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
              />
            </div>
          ) : (
            <>
              <p className="text-sm font-medium text-gray-900 truncate">{item.name}</p>
              {item.description && (
                <p className="text-xs text-gray-500 mt-0.5 truncate">{item.description}</p>
              )}
            </>
          )}

          <div className="flex items-center gap-3 mt-1.5 flex-wrap">
            {item.connection && (
              <span className="flex items-center gap-1 text-xs text-gray-400">
                <Database className="w-3 h-3" />
                {item.connection.name}
              </span>
            )}
            <span className="flex items-center gap-1 text-xs text-gray-400">
              <Clock className="w-3 h-3" />
              {formatDate(item.createdAt)}
            </span>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {editing ? (
            <>
              <button
                onClick={handleSaveEdit}
                disabled={saving || !editName.trim()}
                className="p-1.5 text-green-500 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-40"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => { setEditing(false); setEditName(item.name); setEditDesc(item.description || '') }}
                className="p-1.5 text-gray-400 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleRun}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-violet-600 bg-violet-50 hover:bg-violet-100 rounded-lg transition-colors"
                title="Run in Query page"
              >
                <Play className="w-3 h-3" />
                Run
              </button>
              <button
                onClick={() => setEditing(true)}
                className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                title="Rename"
              >
                <Pencil className="w-3.5 h-3.5" />
              </button>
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
            </>
          )}
        </div>
      </div>

      {/* Expanded SQL */}
      {expanded && !editing && (
        <div className="border-t border-gray-100 px-4 py-3 bg-gray-50">
          <p className="text-xs text-gray-500 mb-1.5 italic">{item.question}</p>
          <pre className="text-xs font-mono text-gray-700 whitespace-pre-wrap break-words leading-relaxed">
            {item.sql}
          </pre>
        </div>
      )}
    </div>
  )
}