// app/(dashboard)/saved/page.js
'use client'

import { useState, useEffect } from 'react'
import { Loader2, AlertTriangle } from 'lucide-react'
import SavedList from '@/components/saved/SavedList'

export default function SavedPage() {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/saved')
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) setItems(data)
        else setError('Failed to load saved queries')
      })
      .catch(() => setError('Network error'))
      .finally(() => setLoading(false))
  }, [])

  function handleDelete(id) {
    setItems((prev) => prev.filter((i) => i.id !== id))
  }

  function handleUpdate(updated) {
    setItems((prev) => prev.map((i) => (i.id === updated.id ? updated : i)))
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="mb-6">
        <h1 className="text-xl font-semibold text-gray-900">Saved Queries</h1>
        <p className="text-sm text-gray-500 mt-1">
          {items.length > 0
            ? `${items.length} saved ${items.length === 1 ? 'query' : 'queries'}`
            : 'Bookmark queries from History to reuse them anytime'}
        </p>
      </div>

      {loading && (
        <div className="flex items-center gap-3 text-gray-500 py-16 justify-center">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm">Loading saved queries…</span>
        </div>
      )}

      {!loading && error && (
        <div className="flex items-start gap-3 p-4 bg-red-50 border border-red-100 rounded-xl">
          <AlertTriangle className="w-4 h-4 text-red-500 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-red-600">{error}</p>
        </div>
      )}

      {!loading && !error && (
        <SavedList
          items={items}
          onDelete={handleDelete}
          onUpdate={handleUpdate}
        />
      )}
    </div>
  )
}